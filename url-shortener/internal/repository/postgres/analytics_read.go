package postgres

import (
	"context"
	"url-shortener/internal/core"
)

// Re-using the AnalyticsRepository file for read operations
// In a clean architecture, we usually separate Read and Write models, but we'll combine them for MVP.

func (r *AnalyticsRepository) GetAnalyticsByHash(ctx context.Context, hash string) (*core.AnalyticsStats, error) {
	stats := &core.AnalyticsStats{
		ByCountry: make(map[string]int64),
		ByDate:    make(map[string]int64),
	}

	// 1. Get Total Clicks
	err := r.db.QueryRow(ctx, "SELECT COUNT(*) FROM public.clicks WHERE url_hash = $1", hash).Scan(&stats.TotalClicks)
	if err != nil {
		return nil, err
	}

	// 2. Get Clicks by Country
	rows, err := r.db.Query(ctx, "SELECT COALESCE(country_code, 'Unknown'), COUNT(*) FROM public.clicks WHERE url_hash = $1 GROUP BY country_code", hash)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var country string
			var count int64
			if err := rows.Scan(&country, &count); err == nil {
				stats.ByCountry[country] = count
			}
		}
	}

	// 3. Get Clicks by Date (Time Series for Charts)
	timeQuery := `
		SELECT TO_CHAR(click_timestamp, 'YYYY-MM-DD'), COUNT(*) 
		FROM public.clicks 
		WHERE url_hash = $1 
		GROUP BY TO_CHAR(click_timestamp, 'YYYY-MM-DD')
		ORDER BY TO_CHAR(click_timestamp, 'YYYY-MM-DD') ASC
	`
	timeRows, err := r.db.Query(ctx, timeQuery, hash)
	if err == nil {
		defer timeRows.Close()
		for timeRows.Next() {
			var dateStr string
			var count int64
			if err := timeRows.Scan(&dateStr, &count); err == nil {
				stats.ByDate[dateStr] = count
			}
		}
	}

	return stats, nil
}
