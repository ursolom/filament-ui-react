// Package store holds the demo state envelope. With DATABASE_URL set it
// persists to Postgres (Prisma Postgres) via pgx in app_state/records;
// without it, an in-memory seed is used (local fallback).
package store

import (
	"context"
	_ "embed"
	"encoding/json"
	"fmt"
	"os"
	"sort"
	"strings"
	"sync"

	"github.com/jackc/pgx/v5/pgxpool"
)

//go:embed seed.json
var seedJSON []byte

type Envelope map[string]any

var (
	mu    sync.Mutex
	state Envelope
	pool  *pgxpool.Pool
	once  sync.Once
)

func initDB() {
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		return
	}
	p, err := pgxpool.New(context.Background(), url)
	if err != nil {
		fmt.Fprintln(os.Stderr, "pgx connect:", err)
		return
	}
	pool = p
	_, _ = pool.Exec(context.Background(), `CREATE TABLE IF NOT EXISTS app_state (id int PRIMARY KEY, data jsonb NOT NULL)`)
	_, _ = pool.Exec(context.Background(), `CREATE TABLE IF NOT EXISTS records (collection text NOT NULL, id text NOT NULL, data jsonb NOT NULL, PRIMARY KEY (collection, id))`)
}

func seed() Envelope {
	var e Envelope
	_ = json.Unmarshal(seedJSON, &e)
	return e
}

// Load returns the current envelope, seeding on first use.
func Load() Envelope {
	once.Do(initDB)
	mu.Lock()
	defer mu.Unlock()
	if state != nil {
		return state
	}
	if pool != nil {
		var raw []byte
		err := pool.QueryRow(context.Background(), `SELECT data FROM app_state WHERE id=1`).Scan(&raw)
		if err == nil {
			var e Envelope
			if json.Unmarshal(raw, &e) == nil {
				state = e
				return state
			}
		}
	}
	state = seed()
	persistLocked()
	return state
}

func persistLocked() {
	if pool == nil || state == nil {
		return
	}
	raw, _ := json.Marshal(state)
	_, _ = pool.Exec(context.Background(),
		`INSERT INTO app_state (id, data) VALUES (1, $1) ON CONFLICT (id) DO UPDATE SET data=EXCLUDED.data`, raw)
	// Mirror entities into records for SQL inspection.
	if ents, ok := state["entities"].(map[string]any); ok {
		for coll, recs := range ents {
			if m, ok := recs.(map[string]any); ok {
				for id, rec := range m {
					b, _ := json.Marshal(rec)
					_, _ = pool.Exec(context.Background(),
						`INSERT INTO records (collection, id, data) VALUES ($1,$2,$3) ON CONFLICT (collection,id) DO UPDATE SET data=EXCLUDED.data`,
						coll, id, b)
				}
			}
		}
	}
}

// Save replaces the envelope and persists it.
func Save(e Envelope) {
	Load()
	mu.Lock()
	defer mu.Unlock()
	state = e
	persistLocked()
}

// Reset reseeds.
func Reset() Envelope {
	Load()
	mu.Lock()
	defer mu.Unlock()
	state = seed()
	persistLocked()
	return state
}

func entities() map[string]any {
	e := Load()
	ents, _ := e["entities"].(map[string]any)
	return ents
}

// Collections lists collection names.
func Collections() []string {
	names := []string{}
	for k := range entities() {
		names = append(names, k)
	}
	sort.Strings(names)
	return names
}

// List returns records of a collection, optionally filtered by q.
func List(coll, q string) ([]any, bool) {
	recs, ok := entities()[coll].(map[string]any)
	if !ok {
		return nil, false
	}
	out := []any{}
	ql := strings.ToLower(q)
	for _, rec := range recs {
		if q != "" {
			b, _ := json.Marshal(rec)
			if !strings.Contains(strings.ToLower(string(b)), ql) {
				continue
			}
		}
		out = append(out, rec)
	}
	sort.Slice(out, func(i, j int) bool {
		a, _ := out[i].(map[string]any)["id"].(string)
		b, _ := out[j].(map[string]any)["id"].(string)
		return a < b
	})
	return out, true
}

// Get one record.
func Get(coll, id string) (any, bool) {
	recs, ok := entities()[coll].(map[string]any)
	if !ok {
		return nil, false
	}
	rec, ok := recs[id]
	return rec, ok
}

// Put creates or replaces a record.
func Put(coll, id string, rec map[string]any) bool {
	e := Load()
	mu.Lock()
	defer mu.Unlock()
	ents, _ := e["entities"].(map[string]any)
	recs, ok := ents[coll].(map[string]any)
	if !ok {
		return false
	}
	rec["id"] = id
	recs[id] = rec
	persistLocked()
	return true
}

// Delete removes a record.
func Delete(coll, id string) bool {
	e := Load()
	mu.Lock()
	defer mu.Unlock()
	ents, _ := e["entities"].(map[string]any)
	recs, ok := ents[coll].(map[string]any)
	if !ok {
		return false
	}
	if _, ok := recs[id]; !ok {
		return false
	}
	delete(recs, id)
	persistLocked()
	return true
}

// Search across collections.
func Search(q string) map[string][]any {
	out := map[string][]any{}
	for _, coll := range Collections() {
		if recs, ok := List(coll, q); ok && len(recs) > 0 {
			if len(recs) > 10 {
				recs = recs[:10]
			}
			out[coll] = recs
		}
	}
	return out
}

// Notifications returns database notifications.
func Notifications() []any {
	e := Load()
	m, _ := e["databaseNotifications"].(map[string]any)
	out := []any{}
	for _, v := range m {
		out = append(out, v)
	}
	return out
}

// MarkNotificationRead sets readAt.
func MarkNotificationRead(id string) bool {
	e := Load()
	mu.Lock()
	defer mu.Unlock()
	m, _ := e["databaseNotifications"].(map[string]any)
	rec, ok := m[id].(map[string]any)
	if !ok {
		return false
	}
	rec["readAt"] = "2026-01-15T12:00:00.000Z"
	persistLocked()
	return true
}

// Backend reports which persistence is active.
func Backend() string {
	Load()
	if pool != nil {
		return "postgres"
	}
	return "memory-seed"
}
