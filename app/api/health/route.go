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
	httpx.JSON(w, 200, map[string]any{"ok": true, "backend": store.Backend(), "collections": store.Collections()})
}

// OPTIONS answers CORS preflights for the split frontend/API
// deployment (see internal/httpx.CORS).
func OPTIONS(w http.ResponseWriter, r *http.Request) {
	httpx.CORS(w, r)
}
