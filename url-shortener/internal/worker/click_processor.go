package worker

import (
	"context"
	"log"
	"time"

	"url-shortener/internal/core"
)

type ClickProcessor struct {
	repo          core.AnalyticsRepository
	EventChannel  chan core.ClickEvent
	batchSize     int
	flushInterval time.Duration
}

func NewClickProcessor(repo core.AnalyticsRepository, batchSize int, flushInterval time.Duration) *ClickProcessor {
	return &ClickProcessor{
		repo:          repo,
		EventChannel:  make(chan core.ClickEvent, 10000), // Buffered channel up to 10k items
		batchSize:     batchSize,
		flushInterval: flushInterval,
	}
}

func (p *ClickProcessor) Start(ctx context.Context) {
	go func() {
		var batch []core.ClickEvent
		ticker := time.NewTicker(p.flushInterval)
		defer ticker.Stop()

		for {
			select {
			case <-ctx.Done():
				// Flush any remaining clicks on graceful shutdown
				if len(batch) > 0 {
					p.flush(batch)
				}
				log.Println("ClickProcessor shutting down gracefully.")
				return

			case event := <-p.EventChannel:
				batch = append(batch, event)
				if len(batch) >= p.batchSize {
					p.flush(batch)
					batch = make([]core.ClickEvent, 0, p.batchSize) // Reset slice
					ticker.Reset(p.flushInterval)                   // Reset ticker
				}

			case <-ticker.C:
				if len(batch) > 0 {
					p.flush(batch)
					batch = make([]core.ClickEvent, 0, p.batchSize) // Reset slice
				}
			}
		}
	}()
}

func (p *ClickProcessor) flush(batch []core.ClickEvent) {
	// 5-second timeout for the DB insert so it doesn't hang indefinitely
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	err := p.repo.BatchInsertClicks(ctx, batch)
	if err != nil {
		log.Printf("Failed to batch insert %d clicks: %v\n", len(batch), err)
		// Important: In a robust setup, push failed batches to a Dead Letter Queue (DLQ).
	} else {
		log.Printf("Successfully flushed %d clicks to metrics DB\n", len(batch))
	}
}
