package handler

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

// RateLimitMiddleware implements a Fixed-Window rate limiter using Redis
func RateLimitMiddleware(rdb *redis.Client, maxRequests int64, window time.Duration) gin.HandlerFunc {
	return func(c *gin.Context) {
		clientIP := c.ClientIP()

		userID, exists := c.Get("userID")
		identifier := clientIP
		if exists {
			identifier = fmt.Sprintf("%v", userID)
		}

		key := fmt.Sprintf("ratelimit:%s:%d", identifier, time.Now().Unix()/(int64(window.Seconds())))

		ctx := context.Background()

		// Increment the counter
		count, err := rdb.Incr(ctx, key).Result()
		if err != nil {
			// If Redis is down, we allow the request to pass to not break the API (Fail open)
			c.Next()
			return
		}

		// Set expiration on first increment
		if count == 1 {
			rdb.Expire(ctx, key, window)
		}

		if count > maxRequests {
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "rate limit exceeded"})
			c.Abort()
			return
		}

		c.Next()
	}
}
