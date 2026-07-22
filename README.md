# NEXUS — AI-Powered Problem Intelligence Platform

NEXUS is a Problem Intelligence Platform that enables people and organizations to discover proven problem solvers through code evidence, structured AI architecture extraction, and semantic search rather than resumes.

---

## Workspace Folder Tree

```text
nexus/
├── apps/
│   ├── frontend/                 # Next.js App Router (React, Tailwind, Query, Zustand)
│   ├── backend/                  # NestJS API Gateway & Core Service (Prisma, JWT, Swagger)
│   └── ai-service/               # Python FastAPI Service (OpenAI LLM, Sentence-Transformers)
│
├── packages/
│   └── shared/                   # Shared DTOs, Zod schemas, TypeScript types, constants
│
├── docs/                         # Production Architecture Specification (docs/architecture.md)
├── scripts/                      # Bootstrap scripts (scripts/dev-setup.sh)
├── docker/                       # Container files
├── .github/                      # CI/CD GitHub Actions Workflow (.github/workflows/ci.yml)
├── docker-compose.yml            # Local PostgreSQL + pgvector, Redis, MinIO, pgAdmin
├── pnpm-workspace.yaml
├── turbo.json
├── package.json
└── README.md
```

---

## 🚀 Quickstart & Installation

### Prerequisites

* Node.js `>= 18.0.0`
* pnpm `>= 9.0.0`
* Docker & Docker Compose
* Python `>= 3.11`

### 1. Initialize Workspace Environment

```bash
# Clone repository and enter directory
cd nexus

# Run dev setup script (copies .env, starts Docker, runs DB migration & seeds)
./scripts/dev-setup.sh
```

### 2. Start Services Locally

```bash
# Start all microservices in parallel via Turborepo
pnpm dev
```

* **Frontend App**: `http://localhost:3000`
* **NestJS Core Backend**: `http://localhost:4000/api/v1`
* **Swagger API Documentation**: `http://localhost:4000/api/docs`
* **Python AI Service**: `http://localhost:8000/health`
* **pgAdmin Console**: `http://localhost:5050` (User: `admin@nexus.dev`, Password: `admin_password`)
* **MinIO Console**: `http://localhost:9001` (User: `minio_admin`, Password: `minio_password`)

---

## 🛠️ Microservice Architecture & API Endpoints

### Authentication & Users (`/api/v1/auth`, `/api/v1/users`)
* `POST /api/v1/auth/register` — Register a new solver account.
* `POST /api/v1/auth/login` — Authenticate and receive JWT access/refresh tokens.
* `GET /api/v1/users/me` — Fetch current user profile, projects, and inferred skills.
* `GET /api/v1/users/:username` — Public solver profile and problem graph view.

### Projects & Evidence (`/api/v1/projects`)
* `POST /api/v1/projects` — Create project draft and metadata.
* `GET /api/v1/projects/my-projects` — List authenticated user projects.
* `GET /api/v1/projects/:id` — View public project page and AI problem node.
* `POST /api/v1/projects/:id/evidence/upload-url` — Generate S3 pre-signed upload URL.
* `POST /api/v1/projects/:id/evidence` — Confirm file upload metadata.

### AI Problem Engine & Vector Search (`/api/v1/projects/:id/ai`, `/api/v1/search`)
* `POST /api/v1/projects/:id/ai/analyze` — Trigger async Python AI problem extraction.
* `GET /api/v1/projects/:id/ai/stream` — Real-time Server-Sent Events progress logs.
* `GET /api/v1/search` — Hybrid vector (`pgvector` HNSW) + full-text search across solved problems.
* `GET /api/v1/search/solvers` — Discover top problem solvers ranked by skill evidence.

---

## ⚡ Startup Verification Checklist

| Service / Metric | Target URL / Command | Verification Criteria |
| :--- | :--- | :--- |
| **Monorepo Build** | `pnpm build` | All workspaces compile cleanly with zero TypeScript errors. |
| **PostgreSQL + pgvector** | `localhost:5432` | Extension `vector` enabled; seed data loaded successfully. |
| **NestJS OpenAPI Specs** | `http://localhost:4000/api/docs` | Interactive Swagger UI displays all endpoints with bearer auth support. |
| **FastAPI Health Endpoint** | `http://localhost:8000/health` | Returns `{"status": "ok", "service": "nexus-ai-service"}`. |
| **Next.js Web Frontend** | `http://localhost:3000` | Landing page, Login, Dashboard, Search, and Submit Project forms render properly. |
| **CI/CD Pipeline** | `.github/workflows/ci.yml` | Linting, type-checking, and Docker builds complete cleanly. |
