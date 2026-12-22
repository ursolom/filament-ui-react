package route

import (
	"net/http"

	"filament-ui-react/internal/auth"
	"filament-ui-react/internal/httpx"
)

// POST /api/auth/logout — clears the demo_session cookie. Tokens are
// stateless, so clearing the cookie is the whole logout.
func POST(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	auth.ClearSessionCookie(w, r)
	httpx.JSON(w, 200, map[string]bool{"ok": true})
}

// OPTIONS answers CORS preflights for the split frontend/API
// deployment (see internal/httpx.CORS).
func OPTIONS(w http.ResponseWriter, r *http.Request) {
	httpx.CORS(w, r)
}
