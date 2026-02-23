package service

import (
	"context"
	"errors"
	"time"

	"url-shortener/internal/core"
	redisRepo "url-shortener/internal/repository/redis"
	"url-shortener/pkg/base62"
	"url-shortener/pkg/snowflake"

	"github.com/google/uuid"
)

type URLService struct {
	repo          core.URLRepository
	cacheRepo     *redisRepo.CacheRepository
	analyticsRepo core.AnalyticsRepository
	snowflake     *snowflake.Generator
}

func NewURLService(repo core.URLRepository, cacheRepo *redisRepo.CacheRepository, analyticsRepo core.AnalyticsRepository, sf *snowflake.Generator) *URLService {
	return &URLService{
		repo:          repo,
		cacheRepo:     cacheRepo,
		analyticsRepo: analyticsRepo,
		snowflake:     sf,
	}
}

func (s *URLService) ShortenURL(ctx context.Context, originalURL string, userID uuid.UUID) (*core.URL, error) {
	id := s.snowflake.Generate()
	hash := base62.Encode(id)

	url := &core.URL{
		ID:          id,
		Hash:        hash,
		OriginalURL: originalURL,
		UserID:      userID,
		CreatedAt:   time.Now().UTC(),
	}

	if err := s.repo.Create(ctx, url); err != nil {
		return nil, err
	}

	return url, nil
}

func (s *URLService) GetAnalytics(ctx context.Context, hash string, userID uuid.UUID) (*core.AnalyticsStats, error) {
	// 1. Verify ownership
	url, err := s.repo.GetByHash(ctx, hash)
	if err != nil {
		return nil, err
	}
	if url.UserID != userID {
		return nil, errors.New("unauthorized to view these analytics")
	}

	// 2. Fetch stats
	return s.analyticsRepo.GetAnalyticsByHash(ctx, hash)
}

func (s *URLService) GetUserURLs(ctx context.Context, userID uuid.UUID) ([]*core.URL, error) {
	return s.repo.GetByUserID(ctx, userID)
}
func (s *URLService) GetRedirectURL(ctx context.Context, hash string) (string, error) {
	// Cache Aside Pattern: Try Cache First
	if s.cacheRepo != nil {
		cachedURL, err := s.cacheRepo.GetURL(ctx, hash)
		if err == nil && cachedURL != "" {
			return cachedURL, nil // Cache Hit!
		}
		// Notice: On connection err from Redis, we swallow it and fallback to DB.
	}

	// Cache Miss! Fallback to DB
	url, err := s.repo.GetByHash(ctx, hash)
	if err != nil {
		return "", err
	}

	// Async Update Cache (TTL 24 hours)
	if s.cacheRepo != nil {
		go func(hash, originalURL string) {
			_ = s.cacheRepo.SetURL(context.Background(), hash, originalURL, 24*time.Hour)
		}(url.Hash, url.OriginalURL)
	}

	return url.OriginalURL, nil
}
