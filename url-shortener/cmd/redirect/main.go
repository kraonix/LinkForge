package main

import (
	"context"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/redis/go-redis/v9"
	"github.com/sirupsen/logrus"

	"url-shortener/internal/handler"
	"url-shortener/internal/repository/postgres"
	redisRepo "url-shortener/internal/repository/redis"
	"url-shortener/internal/service"
	"url-shortener/internal/worker"
)

func main() {
	// 0. Setup Structured Logger
	logrus.SetFormatter(&logrus.JSONFormatter{})
	logrus.Info("Bootstrapping Redirect API...")

	// 1. Setup Database Connection
	dbURL := "postgresql://postgres:postgres@localhost:54322/postgres" // Supabase local DB
	if dbEnv := os.Getenv("DATABASE_URL"); dbEnv != "" {
		dbURL = dbEnv
	}

	ctx := context.Background()
	dbPool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		logrus.Fatalf("Unable to connect to database: %v", err)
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
		logrus.Fatalf("Unable to parse Redis URL: %v", err)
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
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))
	r.GET("/:hash", redirectHandler.Redirect)

	// 4. Start Server and Worker
	go clickWorker.Start(ctx)

	logrus.WithFields(logrus.Fields{"port": 8081}).Info("Starting Redirect Service Server")
	if err := http.ListenAndServe(":8081", r); err != nil {
		logrus.Fatalf("Server failed: %v", err)
	}
}
