package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

func GET(w http.ResponseWriter, r *http.Request) {
	httpx.JSON(w, 200, store.Load())
}

func PUT(w http.ResponseWriter, r *http.Request) {
	var e store.Envelope
	if err := httpx.Decode(r, &e); err != nil {
		httpx.JSON(w, 400, map[string]string{"error": "invalid json"})
		return
	}
	store.Save(e)
	httpx.JSON(w, 200, map[string]bool{"ok": true})
}
