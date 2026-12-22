package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

func POST(w http.ResponseWriter, r *http.Request) {
	httpx.JSON(w, 200, store.Reset())
}
