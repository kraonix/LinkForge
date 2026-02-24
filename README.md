# LinkForge 🔗

[![LinkForge CI](https://github.com/yourusername/LinkForge/actions/workflows/ci.yml/badge.svg)](https://github.com/yourusername/LinkForge/actions/workflows/ci.yml)

LinkForge is a highly scalable, distributed URL Shortener application built from scratch with Go and Next.js. It features a robust High Availability (HA) architecture leveraging PostgreSQL Replication, Redis caching, structured logging, and Prometheus monitoring.

## 🌟 Key Features

*   **Custom URL Shortening:** Generate robust, collision-free short links using Twitter's Snowflake ID allocation algorithm and Base62 encoding.
*   **High Performance Redirection:** Heavily optimized `GET /{hash}` redirection service with sub-millisecond latency using a Redis Cache-Aside pattern.
*   **Distributed Architecture:** Physically separated **Management API** (for CRUD and auth) and **Redirect API** (for handling high-throughput redirect traffic).
*   **Advanced Analytics:** Comprehensive click tracking with asynchronous event batching. View real-time geolocation and time-series data.
*   **High Availability Setup:** Production-ready `docker-compose.ha.yml` topology with Nginx API Gateway, Postgres Primary-Replica, and Redis token bucket rate limiting.
*   **Modern Frontend:** A beautiful, responsive Next.js 14 App Router dashboard built with TailwindCSS and React Query for seamless API integration.

---

## 🏗️ System Architecture

LinkForge handles scale through modular decoupling and database read replicas.

```mermaid
graph TD
    Client([👤 Client Application]) --> Nginx[🌐 Nginx API Gateway\nLoad Balancer]
    
    subgraph Frontend Subsystem
        Nginx -.->|/ | NextJS[⚛️ Next.js SSR Web Client]
    end
    
    subgraph Management Subsystem
        Nginx -->|/api/v1/*| API[⚙️ Go Management API\nAuth, CRUD, Analytics]
        API -->|Read/Write| PG_Primary[(🐘 Postgres Primary)]
        API <-->|Rate Limiting| Redis[(🔴 Redis LRU Cache)]
    end
    
    subgraph Redirection Subsystem
        Nginx -->|/uN3PHPDtrG| Redirect[🚀 Go Redirect Worker\nHigh Throughput 302s]
        Redirect <-->|Cache Hit| Redis
        Redirect -->|Cache Miss (Read)| PG_Replica[(🐘 Postgres Replica)]
        Redirect ..->|Async Click Steam| API
    end
    
    PG_Primary -.->|Streaming Replication| PG_Replica
    Prometheus([📈 Prometheus scraper]) -.->|/metrics| API
    Prometheus -.->|/metrics| Redirect
```

## 🛠️ Technology Stack

| Domain | Technology |
| :--- | :--- |
| **Backend Core** | Go (Golang) 1.21, Gin HTTP Framework |
| **Frontend App** | Next.js 14, React, TailwindCSS, React Query, Recharts |
| **Database** | PostgreSQL 15, Pgx Pool |
| **Cache & Limiting** | Redis 7 |
| **Observability** | Prometheus, Logrus (Structured JSON) |
| **Infrastructure** | Docker, Nginx, GitHub Actions CI/CD |

---

## 🚀 Getting Started

### Prerequisites
*   [Docker](https://www.docker.com/) and Docker Compose
*   [Go 1.21+](https://go.dev/) (For local development)
*   [Node.js 18+](https://nodejs.org/) (For local UI development)

### 1. High Availability Docker Deployment (Recommended)

Boot the entire production-like cluster (Nginx, Go APIs, Next.js, Postgres Primary/Replica, Redis) via Docker Compose:

```bash
git clone https://github.com/yourusername/LinkForge.git
cd LinkForge

# Build and start the cluster
docker-compose -f docker-compose.ha.yml up --build -d
```

*   **Web Dashboard:** `http://localhost:80`
*   **Management API:** `http://localhost:80/api/v1`
*   **Short Links Hub:** `http://localhost:80/{hash}`

### 2. Local Development (Manual Services)

If you prefer to run the components individually without Nginx/Docker orchestration:

```bash
# 1. Start the MVP Database and Cache
cd url-shortener
docker-compose up -d

# 2. Start the Management Go API (Port 8080)
go run cmd/api/main.go

# 3. Start the Redirect Go Worker (Port 8081)
go run cmd/redirect/main.go

# 4. Start the Next.js Frontend (Port 3000)
cd ../url-shortener-web
npm install
npm run dev
```

---

## 📖 API Documentation

The Management API exposes RESTful endpoints secured via JWT.

### Authentication
*   `POST /api/v1/register` - Create a new account
*   `POST /api/v1/login` - Authenticate and receive a JWT

### URLs
*   `POST /api/v1/urls` - Generate a new shortened URL
    *   *Body:* `{"original_url": "https://example.com"}`
*   `GET /api/v1/urls` - List all URLs for the authenticated user
*   `GET /api/v1/urls/:hash/analytics` - Retrieve deep analytics for a specific link

### System
*   `GET /metrics` - Prometheus metrics export (Available on both `cmd/api` and `cmd/redirect`)

---

## 🧪 Load Testing

LinkForge includes a pre-configured `k6` load testing script to validate caching efficacy and database performance.

```bash
# Ensure the backend is running, then execute:
k6 run k6/load-test.js
```

Target benchmarks:
*   Sub `50ms` latency on cache-hit redirections.
*   `1000+` RPS throughput on the Redirect service.
*   Zero dropped connections during HA database failover testing.

## 📜 License
MIT License.
