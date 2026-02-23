package snowflake

import (
	"errors"
	"sync"
	"time"
)

const (
	epoch        = int64(1672531200000) // Jan 1 2023 00:00:00 UTC
	nodeBits     = uint8(10)
	sequenceBits = uint8(12)

	maxNode     = -1 ^ (-1 << nodeBits)
	maxSequence = -1 ^ (-1 << sequenceBits)

	timeShift = nodeBits + sequenceBits
	nodeShift = sequenceBits
)

// Generator represents a Snowflake ID generator
type Generator struct {
	mu       sync.Mutex
	nodeID   int64
	lastTime int64
	sequence int64
}

// New creates a new Snowflake generator
func New(nodeID int64) (*Generator, error) {
	if nodeID < 0 || nodeID > maxNode {
		return nil, errors.New("node ID out of range")
	}

	return &Generator{
		nodeID:   nodeID,
		lastTime: 0,
		sequence: 0,
	}, nil
}

// Generate creates a unique int64 ID
func (g *Generator) Generate() int64 {
	g.mu.Lock()
	defer g.mu.Unlock()

	now := time.Now().UnixNano() / 1e6 // Convert to milliseconds

	if now == g.lastTime {
		g.sequence = (g.sequence + 1) & maxSequence
		if g.sequence == 0 {
			// Sequence exhausted, wait for next millisecond
			for now <= g.lastTime {
				now = time.Now().UnixNano() / 1e6
			}
		}
	} else {
		g.sequence = 0
	}

	g.lastTime = now

	return ((now - epoch) << timeShift) | (g.nodeID << nodeShift) | g.sequence
}
