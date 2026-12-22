package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

// Demo auth: accepts the prefilled demo account (simulation, like the
// official demo). No real credentials are stored or checked.
func POST(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := httpx.Decode(r, &body); err != nil || body.Email == "" {
		httpx.JSON(w, 400, map[string]string{"error": "email required"})
		return
	}
	users, _ := store.List("users", body.Email)
	if len(users) == 0 {
		httpx.JSON(w, 401, map[string]string{"error": "invalid credentials"})
		return
	}
	http.SetCookie(w, &http.Cookie{Name: "demo_session", Value: body.Email, Path: "/", HttpOnly: true, SameSite: http.SameSiteLaxMode})
	httpx.JSON(w, 200, map[string]any{"user": users[0]})
}
