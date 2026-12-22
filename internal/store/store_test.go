package store

import "testing"

func TestSeedAndCRUD(t *testing.T) {
	Reset()
	if len(Collections()) != 23 {
		t.Fatalf("collections=%d", len(Collections()))
	}
	recs, ok := List("products", "")
	if !ok || len(recs) == 0 {
		t.Fatal("products empty")
	}
	if !Put("products", "test_1", map[string]any{"name": "Test"}) {
		t.Fatal("put failed")
	}
	if rec, ok := Get("products", "test_1"); !ok || rec.(map[string]any)["name"] != "Test" {
		t.Fatal("get failed")
	}
	if !Delete("products", "test_1") {
		t.Fatal("delete failed")
	}
	if len(Search("demo")) == 0 {
		t.Fatal("search empty")
	}
	if Backend() != "memory-seed" {
		t.Fatalf("backend=%s", Backend())
	}
}
