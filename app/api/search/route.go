package route

import (
	"net/http"

	"filament-ui-react/internal/httpx"
	"filament-ui-react/internal/store"
)

func GET(w http.ResponseWriter, r *http.Request) {
	httpx.JSON(w, 200, map[string]any{"results": store.Search(r.URL.Query().Get("q"))})
}
