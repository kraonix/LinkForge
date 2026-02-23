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
	"url-shortener/internal/worker"
)

func main() {
	// 1. Setup Database Connection
	dbURL := "postgresql://postgres:postgres@localhost:54322/postgres" // Supabase local DB
	if dbEnv := os.Getenv("DATABASE_URL"); dbEnv != "" {
		dbURL = dbEnv
	}

	ctx := context.Background()
	dbPool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		log.Fatalf("Unable to connect to database: %v\n", err)
	}
	defer dbPool.Close()

	// 2. Initialize Dependencies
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

	analyticsRepo := postgres.NewAnalyticsRepository(dbPool)
	urlSvc := service.NewURLService(urlRepo, cacheRepo, analyticsRepo, nil) // Snowflake is not needed for redirection

	// 2.2 Initialize Analytics Click Worker
	// Batch flush every 100 requests OR every 3 seconds
	clickWorker := worker.NewClickProcessor(analyticsRepo, 100, 3*time.Second)

	redirectHandler := handler.NewRedirectHandler(urlSvc, clickWorker.EventChannel)

	// 3. Setup Router
	r := gin.Default()
	r.GET("/:hash", redirectHandler.Redirect)

	// 4. Start Server and Worker
	go clickWorker.Start(ctx)

	log.Println("Starting Redirect Service on :8081")
	if err := http.ListenAndServe(":8081", r); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
