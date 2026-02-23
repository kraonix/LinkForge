package core

import (
	"context"
	"time"
)

type ClickEvent struct {
	URLHash     string    `json:"url_hash"`
	IPHash      string    `json:"ip_hash"`
	UserAgent   string    `json:"user_agent"`
	CountryCode string    `json:"country_code"`
	Timestamp   time.Time `json:"timestamp"`
}

type AnalyticsStats struct {
	TotalClicks int64            `json:"total_clicks"`
	ByCountry   map[string]int64 `json:"by_country"`
	ByDate      map[string]int64 `json:"by_date"`
}

type AnalyticsRepository interface {
	BatchInsertClicks(ctx context.Context, clicks []ClickEvent) error
	GetAnalyticsByHash(ctx context.Context, hash string) (*AnalyticsStats, error)
}
