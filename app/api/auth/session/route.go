package route

import (
	"net/http"

	"filament-ui-react/internal/auth"
	"filament-ui-react/internal/httpx"
)

// GET /api/auth/session — verifies the demo_session cookie's
// signature and expiry and returns the user (never the password
// hash), or {"user": null} when there is no valid session.
func GET(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	userID, ok := auth.SessionUserID(r)
	if !ok {
		httpx.JSON(w, 200, map[string]any{"user": nil})
		return
	}
	user, ok := auth.FindByID(userID)
	if !ok {
		httpx.JSON(w, 200, map[string]any{"user": nil})
		return
	}
	httpx.JSON(w, 200, map[string]any{"user": user})
}

// OPTIONS answers CORS preflights for the split frontend/API
// deployment (see internal/httpx.CORS).
func OPTIONS(w http.ResponseWriter, r *http.Request) {
	httpx.CORS(w, r)
}
