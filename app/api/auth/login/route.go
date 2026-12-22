package route

import (
	"net/http"

	"filament-ui-react/internal/auth"
	"filament-ui-react/internal/httpx"
)

// POST /api/auth/login — verifies email + password against the auth
// user store (PBKDF2) and sets the signed demo_session cookie.
// Failures are a generic 401 so the response never reveals whether
// the email exists.
func POST(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
		Remember bool   `json:"remember"`
	}
	if err := httpx.Decode(r, &body); err != nil {
		httpx.JSON(w, 400, map[string]string{"error": "invalid request body"})
		return
	}
	user, ok := auth.Authenticate(body.Email, body.Password)
	if !ok {
		httpx.JSON(w, 401, map[string]string{"error": "invalid credentials"})
		return
	}
	auth.SetSessionCookie(w, r, user.ID, body.Remember)
	httpx.JSON(w, 200, map[string]any{"user": user})
}

// OPTIONS answers CORS preflights for the split frontend/API
// deployment (see internal/httpx.CORS).
func OPTIONS(w http.ResponseWriter, r *http.Request) {
	httpx.CORS(w, r)
}
