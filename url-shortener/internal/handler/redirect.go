package handler

import (
	"net/http"

	"time"

	"url-shortener/internal/core"
	"url-shortener/internal/service"

	"github.com/gin-gonic/gin"
)

type RedirectHandler struct {
	urlService   *service.URLService
	clickChannel chan<- core.ClickEvent
}

func NewRedirectHandler(urlService *service.URLService, ch chan<- core.ClickEvent) *RedirectHandler {
	return &RedirectHandler{
		urlService:   urlService,
		clickChannel: ch,
	}
}

func (h *RedirectHandler) Redirect(c *gin.Context) {
	hash := c.Param("hash")

	originalURL, err := h.urlService.GetRedirectURL(c.Request.Context(), hash)
	if err != nil || originalURL == "" {
		c.JSON(http.StatusNotFound, gin.H{"error": "URL not found"})
		return
	}

	// Asynchronously record the click event via our buffered channel
	if h.clickChannel != nil {
		event := core.ClickEvent{
			URLHash:     hash,
			IPHash:      c.ClientIP(),
			UserAgent:   c.Request.UserAgent(),
			CountryCode: c.GetHeader("CF-IPCountry"), // Cloudflare header example
			Timestamp:   time.Now().UTC(),
		}

		// Unbuffered, non-blocking push
		select {
		case h.clickChannel <- event:
		default:
			// Click was dropped because channel buffer was full
		}
	}

	// We issue a 302 Found instead of 301 Moved Permanently
	// so the browser does not permanently cache the redirect.
	// This helps with our analytics engine downstream.
	c.Redirect(http.StatusFound, originalURL)
}
