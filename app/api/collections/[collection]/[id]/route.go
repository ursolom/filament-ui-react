package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

func GET(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	rec, ok := store.Get(r.PathValue("collection"), r.PathValue("id"))
	if !ok {
		httpx.JSON(w, 404, map[string]string{"error": "not found"})
		return
	}
	httpx.JSON(w, 200, rec)
}

func PUT(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	var rec map[string]any
	if err := httpx.Decode(r, &rec); err != nil {
		httpx.JSON(w, 400, map[string]string{"error": "invalid json"})
		return
	}
	if !store.Put(r.PathValue("collection"), r.PathValue("id"), rec) {
		httpx.JSON(w, 404, map[string]string{"error": "unknown collection"})
		return
	}
	httpx.JSON(w, 200, rec)
}

func DELETE(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	if !store.Delete(r.PathValue("collection"), r.PathValue("id")) {
		httpx.JSON(w, 404, map[string]string{"error": "not found"})
		return
	}
	httpx.JSON(w, 200, map[string]bool{"ok": true})
}

// OPTIONS answers CORS preflights for the split frontend/API
// deployment (see internal/httpx.CORS).
func OPTIONS(w http.ResponseWriter, r *http.Request) {
	httpx.CORS(w, r)
}
