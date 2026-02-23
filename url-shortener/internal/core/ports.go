package core

import (
	"context"

	"github.com/google/uuid"
)

// URLRepository defines the data access methods for URLs
type URLRepository interface {
	Create(ctx context.Context, url *URL) error
	GetByHash(ctx context.Context, hash string) (*URL, error)
	GetByUserID(ctx context.Context, userID uuid.UUID) ([]*URL, error)
}

// UserRepository defines the data access methods for Users
type UserRepository interface {
	Create(ctx context.Context, user *User) error
	GetByEmail(ctx context.Context, email string) (*User, error)
	GetByID(ctx context.Context, id uuid.UUID) (*User, error)
}

// URLService defines the business logic methods for URLs
type URLService interface {
	ShortenURL(ctx context.Context, originalURL string, userID uuid.UUID) (*URL, error)
	GetRedirectURL(ctx context.Context, hash string) (string, error)
}
