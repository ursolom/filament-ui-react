package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
)

func POST(w http.ResponseWriter, r *http.Request) {
	http.SetCookie(w, &http.Cookie{Name: "demo_session", Value: "", Path: "/", MaxAge: -1, HttpOnly: true})
	httpx.JSON(w, 200, map[string]bool{"ok": true})
}
