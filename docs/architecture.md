# NEXUS — AI-Powered Problem Intelligence Platform
## System Architecture & Technical Specifications (Phase 1 MVP)

---

## 1. Product Architecture

### 1.1 Architecture Overview

NEXUS is designed as a modular, decoupled, event-driven monorepo architecture. It prioritizes strict separation of concerns, high maintainability, fast user responses, and effortless transition from MVP to a distributed microservice topology.

```mermaid
graph TD
    Client[Client Apps Next.js / React] -->|HTTPS / REST / SSE| Gateway[Next.js App Router API / Edge]
    Gateway -->|JWT Validation / Auth| NestBackend[NestJS API Gateway & Core Service]
    
    NestBackend -->|Relational Data & Vector Queries| Postgres[(PostgreSQL + pgvector)]
    NestBackend -->|Session / Rate Limit / Queue| Redis[(Redis Cache & BullMQ)]
    
    NestBackend -->|Direct Upload Signatures| S3[(Cloud Object Storage S3/R2)]
    Client -->|Direct File Upload| S3
    
    NestBackend -->|Async Analysis Job| Redis
    Redis -->|Worker Queue| AIService[Python FastAPI AI Service]
    
    AIService -->|Fetch Repo Data| GitHubAPI[GitHub REST/GraphQL API]
    AIService -->|LLM Extraction| LLM[OpenAI-Compatible LLM API]
    AIService -->|Generate Embeddings| SentenceTransformer[Sentence Transformers / Local Model]
    AIService -->|Persist Embeddings & Graph| Postgres
```

### 1.2 Service Responsibilities

| Service Component | Technology | Primary Responsibilities |
| :--- | :--- | :--- |
| **Frontend Application** | Next.js 14+ (App Router), React, TypeScript, Tailwind CSS, shadcn/ui | User authentication UI, interactive profile creation, project submission, evidence preview, real-time AI progress monitoring via SSE, semantic search interface, public project showcase, solver profile visualizer. |
| **Core Backend Service** | NestJS, TypeScript, Prisma ORM | Primary API gateway, authentication middleware (Clerk/Auth.js token verification), RBAC/ABAC authorization, Project & Evidence CRUD, S3 pre-signed URL generation, job dispatch to Redis BullMQ, Semantic Search orchestration. |
| **AI Extraction Service** | Python 3.11, FastAPI, Pydantic v2 | GitHub repository ingestion (README, tree, commits), unstructured evidence text extraction, LLM prompt engineering & JSON schema enforcement, Sentence-Transformer embedding generation, confidence score computation. |
| **Primary Database** | PostgreSQL 16+ with `pgvector` extension | Relational storage for users, profiles, projects, evidence metadata, problems, challenges, technologies, inferred skills. HNSW vector index for high-performance vector similarity search. |
| **Cache & Message Broker** | Redis 7+ | Session caching, distributed rate limiting, async job queue management (BullMQ), SSE state synchronization, query caching. |
| **Object Storage** | AWS S3 / Cloudflare R2 | Storage of raw project evidence files (PDFs, images, text documents, code snippets, architectural diagrams). |

### 1.3 Service Communication Patterns

1. **Synchronous HTTP/REST API**: Client-to-Backend and Backend-to-AI Service (for immediate status checks or fast synchronous queries).
2. **Asynchronous Job Queue (Redis / BullMQ)**: When a user triggers AI Analysis, NestJS pushes an analysis payload to Redis. FastAPI workers consume the job out-of-band to prevent UI timeouts during deep repository ingestion and LLM calls.
3. **Server-Sent Events (SSE)**: Real-time progress updates from Backend to Frontend during multi-stage AI extraction (Ingesting GitHub $\rightarrow$ Extracting Text $\rightarrow$ Running LLM $\rightarrow$ Generating Vectors $\rightarrow$ Done).

### 1.4 Technology Stack Rationale

* **Next.js & React**: SSR/SSG capabilities enable SEO optimization for public Project Pages and Solver Profiles, while providing a modern client engine for complex interactive graphs and search interfaces.
* **NestJS**: Enterprise-grade modular TypeScript backend framework. Built-in dependency injection, middleware pipeline, guards, and interceptors ensure clean architecture and testability.
* **FastAPI (Python)**: Industry standard for AI/ML services. Excellent async IO, native integration with PyTorch/HuggingFace libraries, and Pydantic schema validation.
* **Prisma ORM & PostgreSQL (`pgvector`)**: Prisma provides type-safe database access for relational data. `pgvector` eliminates the cost and operational overhead of a separate vector database (e.g., Pinecone, Weaviate) during the MVP phase while offering production-level vector search with HNSW indexes.
* **Sentence-Transformers**: Open-source, deterministic, local embedding models (`all-MiniLM-L6-v2` or `bge-small-en-v1.5`) run directly in FastAPI without external API latency or cost per query token.

---

## 2. Folder Structure

NEXUS uses a Turborepo + pnpm workspace monorepo layout:

```
nexus-platform/
├── apps/
│   ├── frontend/                 # Next.js App Router Application
│   │   ├── src/
│   │   │   ├── app/              # Routes: (auth), (dashboard), projects/, search/, profile/
│   │   │   ├── components/       # shadcn/ui & custom UI components
│   │   │   ├── hooks/            # Custom React hooks (useSearch, useAIStatus)
│   │   │   ├── lib/              # API clients, utils, Clerk client
│   │   │   └── state/            # Zustand global client state
│   │   ├── public/
│   │   ├── tailwind.config.js
│   │   └── package.json
│   │
│   ├── backend/                  # NestJS API Service
│   │   ├── src/
│   │   │   ├── modules/          # Domain modules (auth, users, projects, evidence, ai, search)
│   │   │   ├── common/           # Decorators, guards, filters, interceptors
│   │   │   ├── database/         # Prisma schema, migrations, seeders
│   │   │   └── main.ts
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   └── package.json
│   │
│   └── ai-service/               # Python FastAPI Service
│       ├── app/
│       │   ├── api/              # Route handlers (/extract, /embed, /health)
│       │   ├── core/             # Config, logging, security
│       │   ├── services/         # GitHub crawler, LLM client, Vectorizer
│       │   ├── models/           # Pydantic schemas (Input/Output validation)
│       │   └── main.py
│       ├── requirements.txt
│       └── Dockerfile
│
├── packages/
│   ├── shared/                   # Shared TypeScript interfaces, DTOs, Zod schemas
│   │   ├── src/
│   │   │   ├── dtos/
│   │   │   ├── types/
│   │   │   └── constants/
│   │   └── package.json
│   │
│   ├── config-eslint/            # Shared ESLint configurations
│   └── config-typescript/        # Shared tsconfig definitions
│
├── docs/                         # Architecture, API specs, ER diagrams
│   └── architecture.md
├── scripts/                      # Infrastructure, database seeding, dev ops
│   ├── dev-setup.sh
│   └── seed-db.ts
├── docker-compose.yml            # Local PostgreSQL + pgvector, Redis, S3 LocalStack
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

---

## 3. User Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FE as Frontend (Next.js)
    participant BE as Backend (NestJS)
    participant S3 as Storage (S3/R2)
    participant AI as AI Service (FastAPI)
    participant DB as Postgres + pgvector

    User->>FE: 1. Register / Login & Create Profile
    FE->>BE: POST /api/v1/auth/sync (User Metadata)
    BE->>DB: Save User & Profile Record

    User->>FE: 2. Create Project & Submit Details
    FE->>BE: POST /api/v1/projects (Title, Tagline, GitHub URL)
    BE->>DB: Insert Project (Status: PENDING_ANALYSIS)

    User->>FE: 3. Upload Evidence File
    FE->>BE: POST /api/v1/projects/:id/evidence/upload-url
    BE-->>FE: Return Pre-signed Upload URL
    FE->>S3: PUT File directly to S3
    FE->>BE: POST /api/v1/projects/:id/evidence (Confirm Upload)

    User->>FE: 4. Click "Run AI Analysis"
    FE->>BE: POST /api/v1/projects/:id/analyze
    BE->>BE: Enqueue Job to BullMQ / Redis
    BE-->>FE: Return Job ID (Status: PROCESSING)

    FE->>BE: SSE /api/v1/projects/:id/analysis-stream
    BE->>AI: Trigger Python AI Extractor Async

    AI->>AI: Ingest GitHub README, Tree & Evidence
    AI->>AI: Execute OpenAI LLM Structured Extraction
    AI->>AI: Generate Dense Vector Embeddings

    AI->>DB: Store Problem Graph, Tech, Skills & Vectors
    AI-->>BE: Signal Analysis Complete

    BE-->>FE: SSE Event: ANALYSIS_SUCCESS
    FE->>User: Display Problem Insights & Inferred Skills

    User->>FE: 5. Search Problems / Technologies / Solvers
    FE->>BE: GET /api/v1/search?q="distributed transaction retry"
    BE->>DB: Execute Hybrid Vector (HNSW) + Full-Text Query
    DB-->>BE: Matched Problems & Solver Rankings
    BE-->>FE: Render Ranked Solvers & Evidence Cards
```

---

## 4. Database Design

### 4.1 Schema Entities & Definitions

#### 1. `User`
* **Purpose**: Primary identity record synced with Clerk/Auth.js.
* **Fields**:
  * `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
  * `auth_provider_id`: `VARCHAR(255)` (Unique, Indexed, Auth provider UID)
  * `email`: `VARCHAR(255)` (Unique, Indexed)
  * `username`: `VARCHAR(50)` (Unique, Indexed)
  * `full_name`: `VARCHAR(100)`
  * `avatar_url`: `TEXT`
  * `created_at`: `TIMESTAMPTZ` (default `now()`)
  * `updated_at`: `TIMESTAMPTZ` (default `now()`)

#### 2. `Profile`
* **Purpose**: Developer bio, social links, and aggregated skills cache.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `user_id`: `UUID` (Foreign Key $\rightarrow$ `User.id`, Unique)
  * `headline`: `VARCHAR(150)` (e.g., "Distributed Systems Engineer")
  * `bio`: `TEXT`
  * `github_username`: `VARCHAR(100)`
  * `website_url`: `TEXT`
  * `skills_cached`: `JSONB` (Array of top inferred skills with scores)
  * `created_at`: `TIMESTAMPTZ`
  * `updated_at`: `TIMESTAMPTZ`

#### 3. `Project`
* **Purpose**: Core project artifact submitted by a user.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `user_id`: `UUID` (Foreign Key $\rightarrow$ `User.id`, Indexed)
  * `title`: `VARCHAR(150)`
  * `tagline`: `VARCHAR(255)`
  * `description`: `TEXT`
  * `github_url`: `TEXT`
  * `live_demo_url`: `TEXT`
  * `status`: `ENUM` (`DRAFT`, `PENDING_ANALYSIS`, `ANALYZED`, `FAILED`)
  * `is_public`: `BOOLEAN` (default `true`)
  * `created_at`: `TIMESTAMPTZ`
  * `updated_at`: `TIMESTAMPTZ`

#### 4. `ProjectEvidence`
* **Purpose**: Proof files attached to a project (PDFs, screenshots, docs).
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `project_id`: `UUID` (Foreign Key $\rightarrow$ `Project.id`, Indexed)
  * `file_name`: `VARCHAR(255)`
  * `file_type`: `VARCHAR(50)` (e.g., `application/pdf`, `image/png`)
  * `file_size_bytes`: `BIGINT`
  * `storage_key`: `TEXT` (S3 Key)
  * `extracted_text`: `TEXT` (Extracted plain text for AI processing)
  * `created_at`: `TIMESTAMPTZ`

#### 5. `AIAnalysis`
* **Purpose**: Execution log and metadata for AI processing runs.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `project_id`: `UUID` (Foreign Key $\rightarrow$ `Project.id`, Unique)
  * `status`: `ENUM` (`QUEUED`, `PROCESSING`, `COMPLETED`, `FAILED`)
  * `raw_response`: `JSONB` (Raw JSON payload returned by LLM)
  * `confidence_score`: `FLOAT` (0.0 to 1.0)
  * `reasoning`: `TEXT` (LLM explanation of confidence)
  * `token_usage`: `JSONB` (Prompt and completion token metrics)
  * `error_message`: `TEXT`
  * `completed_at`: `TIMESTAMPTZ`
  * `created_at`: `TIMESTAMPTZ`

#### 6. `Problem`
* **Purpose**: Core problem node extracted from the project by AI.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `project_id`: `UUID` (Foreign Key $\rightarrow$ `Project.id`, Unique)
  * `ai_analysis_id`: `UUID` (Foreign Key $\rightarrow$ `AIAnalysis.id`)
  * `statement`: `TEXT` (Clear problem statement)
  * `domain`: `VARCHAR(100)` (e.g., "Database Optimisation", "Distributed Caching")
  * `difficulty`: `INTEGER` (Scale 1 to 5)
  * `architecture_pattern`: `TEXT`
  * `summary`: `TEXT`
  * `embedding`: `vector(384)` (pgvector dense vector for semantic search, Indexed HNSW)
  * `created_at`: `TIMESTAMPTZ`

#### 7. `ProblemChallenge`
* **Purpose**: Specific technical roadblocks overcome during problem solving.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `problem_id`: `UUID` (Foreign Key $\rightarrow$ `Problem.id`, Indexed)
  * `title`: `VARCHAR(200)`
  * `description`: `TEXT`
  * `resolution`: `TEXT`

#### 8. `Technology`
* **Purpose**: Canonical dictionary of technologies, libraries, and frameworks.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `name`: `VARCHAR(100)` (Unique, e.g., "PostgreSQL")
  * `slug`: `VARCHAR(100)` (Unique, e.g., "postgresql")
  * `category`: `VARCHAR(50)` (e.g., "Database", "Language", "Framework")

#### 9. `ProjectTechnology` (Junction Table)
* **Purpose**: Connects projects to technologies used.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `project_id`: `UUID` (Foreign Key $\rightarrow$ `Project.id`)
  * `technology_id`: `UUID` (Foreign Key $\rightarrow$ `Technology.id`)
  * `role`: `VARCHAR(100)` (e.g., "Primary Database", "Caching Layer")

#### 10. `InferredSkill`
* **Purpose**: Skill inferred by AI backed by concrete problem-solving evidence.
* **Fields**:
  * `id`: `UUID` (Primary Key)
  * `user_id`: `UUID` (Foreign Key $\rightarrow$ `User.id`, Indexed)
  * `problem_id`: `UUID` (Foreign Key $\rightarrow$ `Problem.id`)
  * `technology_id`: `UUID` (Foreign Key $\rightarrow$ `Technology.id`, Optional)
  * `skill_name`: `VARCHAR(100)`
  * `evidence_summary`: `TEXT` (Why this skill is attributed to the person)
  * `confidence_score`: `FLOAT`
  * `created_at`: `TIMESTAMPTZ`

---

## 5. ER Diagram

```mermaid
erDiagram
    User ||--o| Profile : "has"
    User ||--o{ Project : "owns"
    User ||--o{ InferredSkill : "possesses"

    Project ||--o{ ProjectEvidence : "contains"
    Project ||--o| AIAnalysis : "undergoes"
    Project ||--o| Problem : "extracts"
    Project ||--o{ ProjectTechnology : "uses"

    Technology ||--o{ ProjectTechnology : "used in"
    Technology ||--o{ InferredSkill : "associated with"

    AIAnalysis ||--o| Problem : "generates"
    Problem ||--o{ ProblemChallenge : "encounters"
    Problem ||--o{ InferredSkill : "evidences"

    User {
        uuid id PK
        string auth_provider_id UK
        string email UK
        string username UK
        string full_name
        timestamp created_at
    }

    Profile {
        uuid id PK
        uuid user_id FK, UK
        string headline
        text bio
        jsonb skills_cached
    }

    Project {
        uuid id PK
        uuid user_id FK
        string title
        string tagline
        text github_url
        enum status
    }

    ProjectEvidence {
        uuid id PK
        uuid project_id FK
        string file_name
        string storage_key
        text extracted_text
    }

    AIAnalysis {
        uuid id PK
        uuid project_id FK, UK
        enum status
        float confidence_score
        text reasoning
        jsonb raw_response
    }

    Problem {
        uuid id PK
        uuid project_id FK, UK
        uuid ai_analysis_id FK
        text statement
        string domain
        int difficulty
        vector embedding
    }

    ProblemChallenge {
        uuid id PK
        uuid problem_id FK
        string title
        text description
    }

    Technology {
        uuid id PK
        string name UK
        string slug UK
        string category
    }

    ProjectTechnology {
        uuid id PK
        uuid project_id FK
        uuid technology_id FK
        string role
    }

    InferredSkill {
        uuid id PK
        uuid user_id FK
        uuid problem_id FK
        uuid technology_id FK
        string skill_name
        float confidence_score
    }
```

---

## 6. API Design

### 6.1 Endpoints Summary

#### Authentication & Profile

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/sync` | Sync user credentials after Clerk login | Yes |
| `GET` | `/api/v1/users/me` | Fetch current user profile & skills | Yes |
| `PATCH` | `/api/v1/users/me` | Update headline, bio, and social links | Yes |
| `GET` | `/api/v1/users/:username` | View public solver profile & problem graph | No |

#### Project Management

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/projects` | Create a new project draft | Yes |
| `GET` | `/api/v1/projects/my-projects` | List projects created by current user | Yes |
| `GET` | `/api/v1/projects/:id` | Get public project details & AI insights | No |
| `PATCH` | `/api/v1/projects/:id` | Update project metadata | Yes (Owner) |
| `DELETE` | `/api/v1/projects/:id` | Delete a project and associated data | Yes (Owner) |

#### Evidence Upload

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/projects/:id/evidence/upload-url` | Generate S3 pre-signed upload URL | Yes (Owner) |
| `POST` | `/api/v1/projects/:id/evidence` | Confirm upload & trigger text extraction | Yes (Owner) |
| `DELETE` | `/api/v1/projects/:id/evidence/:evidenceId` | Remove evidence attachment | Yes (Owner) |

#### AI Analysis & Insights

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/projects/:id/analyze` | Trigger async AI analysis job | Yes (Owner) |
| `GET` | `/api/v1/projects/:id/analysis-status` | Check AI processing status & progress | Yes (Owner) |
| `GET` | `/api/v1/projects/:id/analysis-stream` | SSE endpoint for real-time analysis logs | Yes (Owner) |

#### Semantic Search & Discovery

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/search` | Semantic & hybrid search over problems | No |
| `GET` | `/api/v1/search/solvers` | Search top solvers by problem domain/skill | No |

---

## 7. AI Pipeline

### 7.1 Extraction Architecture Flow

```mermaid
graph LR
    Input[Project Input: GitHub + Description + Evidence] --> Preproc[Preprocessing & Text Extraction]
    Preproc --> Prompt[Context Assembly & Prompt Injection Defense]
    Prompt --> LLM[OpenAI API / Local LLM - JSON Schema Mode]
    LLM --> Validate[Pydantic Schema Validation & Audit]
    Validate --> Embed[Sentence Transformers Embedding Generator]
    Embed --> DBStore[Persist to Postgres pgvector & Inferred Skills Table]
```

### 7.2 Ingestion & Processing Steps

1. **GitHub Ingestion**: Fetches `README.md`, repository directory structure tree, key configuration files (`package.json`, `Cargo.toml`, `go.mod`), and top commit messages via GitHub REST/GraphQL API.
2. **Evidence Processing**: Extracts plain text from uploaded PDFs, plain text files, and architectural documentation.
3. **Structured Extraction (JSON Schema Enforcement)**: Calls LLM with `response_format={"type": "json_object"}` enforced by Pydantic models.

```json
{
  "problem_statement": "High latency during peak burst traffic due to synchronous database locking on order state transitions.",
  "domain": "Database Performance & Concurrency",
  "technologies": [
    {"name": "PostgreSQL", "role": "Primary Database"},
    {"name": "Redis", "role": "Distributed Lock & Queue"}
  ],
  "architecture_pattern": "Event-Driven Saga Pattern with Redis Backed Queue",
  "difficulty_rating": 4,
  "challenges": [
    {
      "title": "Race condition on concurrent inventory decrement",
      "description": "Multiple workers modified inventory levels simultaneously causing deadlock.",
      "resolution": "Implemented optimistic concurrency control with row versioning."
    }
  ],
  "inferred_skills": [
    {
      "skill_name": "Database Lock Optimization",
      "evidence_summary": "Resolved deadlock by converting synchronous locks to Redis optimistic state transitions.",
      "confidence": 0.92
    }
  ],
  "executive_summary": "Engineered a high-concurrency order pipeline reducing transition latency by 78%.",
  "confidence_score": 0.94,
  "reasoning": "High confidence due to clear documentation in README, commit history, and attached load benchmark evidence."
}
```

4. **Vector Embedding Generation**: Synthesizes a composite text snippet combining `domain`, `problem_statement`, `architecture_pattern`, and `executive_summary`, then vectorizes it using `all-MiniLM-L6-v2` into a 384-dimensional dense float array.

---

## 8. Semantic Search Architecture

```mermaid
graph TD
    Query[User Query: 'How to fix Redis queue latency under load'] --> Vectorizer[AI Service: Vectorize Query]
    Vectorizer --> QueryVector[384-dim Query Vector]
    
    QueryVector --> HybridSearch[Postgres Query Processor]
    Filter[User Filters: Domain=Caching, Tech=Redis] --> HybridSearch
    
    HybridSearch -->|Vector Distance cos_sim| HNSW[pgvector HNSW Index Search]
    HybridSearch -->|Keyword Rank ts_rank| FullText[PostgreSQL Full-Text Index Search]
    
    HNSW --> RRF[Reciprocal Rank Fusion RRF Scoring]
    FullText --> RRF
    
    RRF --> RankedResults[Ranked Problem & Solver Results]
```

### 8.1 Vector Indexing & Hybrid Search Strategy

1. **Index Type**: PostgreSQL `pgvector` HNSW (Hierarchical Navigable Small World) index using Cosine Distance (`vector_cosine_ops`).
2. **Hybrid Search Scoring Formula**:
   $$\text{Final Score} = \alpha \cdot (1 - \text{CosineDistance}) + (1 - \alpha) \cdot \text{NormalizedBM25Score}$$
   *(where $\alpha = 0.7$ prioritizes semantic intent while retaining exact keyword matching).*
3. **Pre-Filtering**: Strict metadata filters (e.g. `technology = 'Redis' AND difficulty >= 3`) are applied within SQL prior to ranking to optimize response latency under 50ms.

---

## 9. Security & Compliance

### 9.1 Authentication & Authorization

* **Auth Provider**: Clerk / Auth.js handles JWT generation, session management, and OAuth GitHub integration.
* **Backend Authentication**: NestJS `AuthGuard` extracts and verifies Bearer JWT tokens against Public RSA Keys.
* **Authorization**: Granular Ownership Guards (ABAC) verify that `req.user.id === project.user_id` before permitting mutation or file uploads.

### 9.2 Data Validation & File Security

* **API Payload Validation**: Every incoming NestJS endpoint enforces Zod / `class-validator` DTO schemas.
* **File Upload Constraints**:
  * Restricted MIME types: `application/pdf`, `image/png`, `image/jpeg`, `text/plain`, `text/markdown`.
  * Max file size: 10 MB per file.
  * Direct S3 Pre-signed Upload URLs prevent large payload stream saturation on NestJS API nodes.
  * File content verification via Magic Number inspection prior to AI text processing.

### 9.3 Rate Limiting & Protection

* **Redis Sliding Window Rate Limiter**:
  * Public APIs: 60 requests/minute.
  * Search API: 30 requests/minute.
  * AI Analysis Trigger API: 5 requests/hour per user (protects against LLM API cost abuse).

---

## 10. Scalability & Evolution Blueprint

| Scale Stage | Architecture Setup | DB Strategy | AI Pipeline | Cache & Storage |
| :--- | :--- | :--- | :--- | :--- |
| **100 Users (MVP)** | Monorepo deployment. Next.js on Vercel; NestJS & FastAPI on Railway; Single Postgres DB. | Single Postgres instance with pgvector extension. | Synchronous or lightweight Redis queue processing for AI. | Single Redis instance, S3 bucket. |
| **1,000 Users** | Separate frontend CDN distribution; NestJS horizontally scaled (2 instances). | Postgres primary node + Redis query caching. | Dedicated FastAPI async worker pool with Redis BullMQ. | Redis caching for hot search queries. |
| **10,000 Users** | Auto-scaling API instances behind load balancer. | Primary DB write node + 2 Read Replicas for search queries. HNSW vector index tuning. | Multi-worker Python process pool, API rate limiting per user tier. | Cloudflare CDN edge caching for public project pages. |
| **100,000 Users** | Decoupled microservices architecture. Dedicated Search microservice. | Database table partitioning by `user_id` / domain. Dedicated pgvector read cluster. | Dedicated GPU inference nodes for local Sentence-Transformers + batch LLM queueing. | Distributed Redis Cluster with read replicas. |
| **1,000,000 Users** | Global multi-region edge deployment. | Dedicated Vector Database (Qdrant / Milvus) or Postgres sharding via Citus DB. | Custom fine-tuned open-source model running on dedicated vLLM cluster. | Global S3 CDN replication (Cloudflare R2). |

---

## 11. Development Roadmap

```mermaid
gantt
    title NEXUS MVP Development Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Core
    Monorepo Setup & Schema     :active, p1, 2026-08-01, 7d
    Auth & User Profiles        :p2, 2026-08-08, 7d
    section Phase 2: Evidence & Project
    Project CRUD & S3 Upload    :p3, 2026-08-15, 7d
    GitHub Ingestion Module     :p4, 2026-08-22, 7d
    section Phase 3: AI Engine
    FastAPI Structured Extract  :p5, 2026-08-29, 10d
    Embedding & Vector Index    :p6, 2026-09-08, 7d
    section Phase 4: Search & Discovery
    Hybrid Vector Search API    :p7, 2026-09-15, 7d
    Public Project & Solver UI  :p8, 2026-09-22, 7d
    section Phase 5: Hardening
    Security, Rate Limits & QA  :p9, 2026-09-29, 7d
```

### Milestone Details

1. **Phase 1: Architecture Foundation & Core Auth**
   * Setup Turborepo, pnpm workspaces, NestJS, Next.js, and Python FastAPI skeleton.
   * Configure PostgreSQL with `pgvector` extension and initial Prisma migrations.
   * Implement Clerk/Auth.js user synchronization and base user management.
2. **Phase 2: Project Management & Evidence Storage**
   * Build Project CRUD endpoints and frontend forms.
   * Implement S3/R2 direct pre-signed URL upload pipeline for evidence files.
   * Build GitHub repository metadata scraper.
3. **Phase 3: AI Pipeline & Structured Extraction Engine**
   * Implement Python FastAPI service with Pydantic output schemas.
   * Integrate OpenAI / LLM JSON mode for Problem, Challenge, and Skill extraction.
   * Implement Sentence-Transformer vectorization pipeline.
4. **Phase 4: Problem Graph & Semantic Search Engine**
   * Create HNSW vector indexes on `Problem.embedding`.
   * Implement Hybrid Search (Vector + Full-Text) SQL queries in NestJS backend.
   * Build discovery UI with search filters, domain facets, and ranking.
5. **Phase 5: Public Pages, Solver Profiles & Release Hardening**
   * Build responsive public Project Showcase and Solver Profile pages.
   * Add Redis rate limiting, input sanitization, error boundaries, and logging.
   * Deploy to staging, execute load tests, and finalize documentation.
