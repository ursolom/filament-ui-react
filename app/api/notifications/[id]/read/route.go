package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

func POST(w http.ResponseWriter, r *http.Request) {
	if !store.MarkNotificationRead(r.PathValue("id")) {
		httpx.JSON(w, 404, map[string]string{"error": "not found"})
		return
	}
	httpx.JSON(w, 200, map[string]bool{"ok": true})
}
