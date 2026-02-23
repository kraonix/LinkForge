package postgres

import (
	"context"

	"url-shortener/internal/core"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

type URLRepository struct {
	db *pgxpool.Pool
}

func NewURLRepository(db *pgxpool.Pool) *URLRepository {
	return &URLRepository{db: db}
}

func (r *URLRepository) Create(ctx context.Context, url *core.URL) error {
	query := `
		INSERT INTO public.urls (id, hash, original_url, user_id, created_at, expires_at)
		VALUES ($1, $2, $3, $4, $5, $6)
	`
	_, err := r.db.Exec(ctx, query,
		url.ID,
		url.Hash,
		url.OriginalURL,
		url.UserID,
		url.CreatedAt,
		url.ExpiresAt,
	)
	return err
}

func (r *URLRepository) GetByHash(ctx context.Context, hash string) (*core.URL, error) {
	query := `
		SELECT id, hash, original_url, user_id, created_at, expires_at
		FROM public.urls
		WHERE hash = $1
	`
	url := &core.URL{}
	err := r.db.QueryRow(ctx, query, hash).Scan(
		&url.ID,
		&url.Hash,
		&url.OriginalURL,
		&url.UserID,
		&url.CreatedAt,
		&url.ExpiresAt,
	)
	if err != nil {
		return nil, err
	}
	return url, nil
}

func (r *URLRepository) GetByUserID(ctx context.Context, userID uuid.UUID) ([]*core.URL, error) {
	query := `
		SELECT id, hash, original_url, user_id, created_at, expires_at
		FROM public.urls
		WHERE user_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var urls []*core.URL
	for rows.Next() {
		url := &core.URL{}
		err := rows.Scan(
			&url.ID,
			&url.Hash,
			&url.OriginalURL,
			&url.UserID,
			&url.CreatedAt,
			&url.ExpiresAt,
		)
		if err != nil {
			return nil, err
		}
		urls = append(urls, url)
	}

	return urls, rows.Err()
}
