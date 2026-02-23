package redis

import (
	"context"
	"time"

	"github.com/redis/go-redis/v9"
)

type CacheRepository struct {
	client *redis.Client
}

func NewCacheRepository(client *redis.Client) *CacheRepository {
	return &CacheRepository{client: client}
}

func (r *CacheRepository) SetURL(ctx context.Context, hash string, originalURL string, expiration time.Duration) error {
	return r.client.Set(ctx, "url:"+hash, originalURL, expiration).Err()
}

func (r *CacheRepository) GetURL(ctx context.Context, hash string) (string, error) {
	val, err := r.client.Get(ctx, "url:"+hash).Result()
	if err == redis.Nil {
		return "", nil // Cache Miss
	} else if err != nil {
		return "", err
	}
	return val, nil // Cache Hit
}
