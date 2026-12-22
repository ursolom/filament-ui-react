package route

import (
	"errors"
	"net/http"
	"strings"

	"filament-ui-react/internal/auth"
	"filament-ui-react/internal/httpx"
)

// POST /api/auth/register — creates an account (PBKDF2-hashed
// password) and signs it in with a session cookie.
func POST(w http.ResponseWriter, r *http.Request) {
	if httpx.CORS(w, r) {
		return
	}
	var body struct {
		Name                 string `json:"name"`
		Email                string `json:"email"`
		Password             string `json:"password"`
		PasswordConfirmation string `json:"passwordConfirmation"`
	}
	if err := httpx.Decode(r, &body); err != nil {
		httpx.JSON(w, 400, map[string]string{"error": "invalid request body"})
		return
	}
	if body.PasswordConfirmation != "" && body.Password != body.PasswordConfirmation {
		httpx.JSON(w, 400, map[string]string{"error": "password confirmation does not match"})
		return
	}
	user, err := auth.Register(body.Name, body.Email, body.Password)
	switch {
	case errors.Is(err, auth.ErrEmailTaken):
		httpx.JSON(w, 409, map[string]string{"error": "email already registered"})
		return
	case errors.Is(err, auth.ErrInvalidInput):
		// The wrapped message is written for clients; strip the sentinel.
		msg := strings.TrimPrefix(err.Error(), auth.ErrInvalidInput.Error()+": ")
		httpx.JSON(w, 400, map[string]string{"error": msg})
		return
	case err != nil:
		httpx.JSON(w, 500, map[string]string{"error": "could not create account"})
		return
	}
	auth.SetSessionCookie(w, r, user.ID, false)
	httpx.JSON(w, 201, map[string]any{"user": user})
}

// OPTIONS answers CORS preflights for the split frontend/API
// deployment (see internal/httpx.CORS).
func OPTIONS(w http.ResponseWriter, r *http.Request) {
	httpx.CORS(w, r)
}
