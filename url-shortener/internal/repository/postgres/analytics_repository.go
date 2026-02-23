package postgres

import (
	"context"

	"url-shortener/internal/core"

	"github.com/jackc/pgx/v5/pgxpool"
)

type AnalyticsRepository struct {
	db *pgxpool.Pool
}

func NewAnalyticsRepository(db *pgxpool.Pool) *AnalyticsRepository {
	return &AnalyticsRepository{db: db}
}

func (r *AnalyticsRepository) BatchInsertClicks(ctx context.Context, clicks []core.ClickEvent) error {
	if len(clicks) == 0 {
		return nil
	}

	// Begin a transaction for batch insertion
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	// In a real high-throughput scenario, we would use pgx.CopyFrom to blast data in.
	// For Phase 3 MVP, prepared SQL batching is completely fine.
	query := `
		INSERT INTO public.clicks (url_hash, ip_hash, user_agent, country_code, click_timestamp)
		VALUES ($1, $2, $3, $4, $5)
	`

	for _, click := range clicks {
		_, err := tx.Exec(ctx, query,
			click.URLHash,
			click.IPHash,
			click.UserAgent,
			click.CountryCode,
			click.Timestamp,
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}
