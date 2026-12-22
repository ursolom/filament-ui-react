package route

import (
	"fmt"
	"net/http"
	"time"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

func GET(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	recs, ok := store.List(r.PathValue("collection"), r.URL.Query().Get("q"))
	if !ok {
		httpx.JSON(w, 404, map[string]string{"error": "unknown collection"})
		return
	}
	httpx.JSON(w, 200, map[string]any{"data": recs, "count": len(recs)})
}

func POST(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	var rec map[string]any
	if err := httpx.Decode(r, &rec); err != nil {
		httpx.JSON(w, 400, map[string]string{"error": "invalid json"})
		return
	}
	id, _ := rec["id"].(string)
	if id == "" {
		id = fmt.Sprintf("%d", time.Now().UnixNano())
	}
	if !store.Put(r.PathValue("collection"), id, rec) {
		httpx.JSON(w, 404, map[string]string{"error": "unknown collection"})
		return
	}
	httpx.JSON(w, 201, rec)
}

// OPTIONS answers CORS preflights for the split frontend/API
// deployment (see internal/httpx.CORS).
func OPTIONS(w http.ResponseWriter, r *http.Request) {
	httpx.CORS(w, r)
}
