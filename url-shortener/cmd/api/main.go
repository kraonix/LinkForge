package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"

	"url-shortener/internal/handler"
	"url-shortener/internal/repository/postgres"
	redisRepo "url-shortener/internal/repository/redis"
	"url-shortener/internal/service"
	"url-shortener/pkg/snowflake"
)

func main() {
	// 1. Setup Database Connection
	// Default postgres local URL for Supabase local dev:
	dbURL := "postgresql://postgres:postgres@localhost:54322/postgres"
	if dbEnv := os.Getenv("DATABASE_URL"); dbEnv != "" {
		dbURL = dbEnv
	}

	ctx := context.Background()
	dbPool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		log.Fatalf("Unable to connect to database: %v\n", err)
	}
	defer dbPool.Close()

	// 2. Initialize Repositories
	userRepo := postgres.NewUserRepository(dbPool)
	urlRepo := postgres.NewURLRepository(dbPool)

	// 2.1 Initialize Redis Cache
	redisURL := "redis://localhost:6379/0"
	if redisEnv := os.Getenv("REDIS_URL"); redisEnv != "" {
		redisURL = redisEnv
	}
	opts, err := redis.ParseURL(redisURL)
	if err != nil {
		log.Fatalf("Unable to parse Redis URL: %v\n", err)
	}
	rdb := redis.NewClient(opts)
	cacheRepo := redisRepo.NewCacheRepository(rdb)

	// 3. Initialize Core Utilities
	sfGen, err := snowflake.New(1) // Node ID 1
	if err != nil {
		log.Fatalf("Failed to initialize Snowflake generator: %v\n", err)
	}

	// 4. Initialize Services
	jwtSecret := "super-secret-key-for-mvp" // Hardcoded for MVP
	analyticsRepo := postgres.NewAnalyticsRepository(dbPool)
	authSvc := service.NewAuthService(userRepo, jwtSecret)
	urlSvc := service.NewURLService(urlRepo, cacheRepo, analyticsRepo, sfGen)

	// 5. Initialize Handlers
	apiHandler := handler.NewAPIHandler(authSvc, urlSvc)

	// 6. Setup Router
	r := gin.Default()

	// Generic IP Rate Limiter (5 requests per minute) for Auth endpoints
	authLimiter := handler.RateLimitMiddleware(rdb, 5, time.Minute)

	// User Rate Limiter (20 requests per minute) for URL Creation
	urlLimiter := handler.RateLimitMiddleware(rdb, 20, time.Minute)

	v1 := r.Group("/api/v1")
	{
		v1.POST("/register", authLimiter, apiHandler.Register)
		v1.POST("/login", authLimiter, apiHandler.Login)

		protected := v1.Group("/")
		protected.Use(handler.AuthMiddleware(jwtSecret))
		protected.Use(urlLimiter)
		{
			protected.POST("/urls", apiHandler.ShortenURL)
			protected.GET("/urls", apiHandler.GetUserURLs)
			protected.GET("/urls/:hash/analytics", apiHandler.GetAnalytics)
		}
	}

	// 7. Start Server
	log.Println("Starting Management API on :8080")
	if err := http.ListenAndServe(":8080", r); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
