package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

func GET(w http.ResponseWriter, r *http.Request) {
	c, err := r.Cookie("demo_session")
	if err != nil || c.Value == "" {
		httpx.JSON(w, 200, map[string]any{"user": nil})
		return
	}
	users, _ := store.List("users", c.Value)
	if len(users) == 0 {
		httpx.JSON(w, 200, map[string]any{"user": nil})
		return
	}
	httpx.JSON(w, 200, map[string]any{"user": users[0]})
}
