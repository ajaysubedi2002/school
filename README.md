# School Management System

A full-stack school management system with an integrated AI chatbot. Built with Django REST Framework on the backend, React on the frontend, and powered by a locally-running LLM via Ollama.

---

## Features

- **User Management** — Role-based accounts for Admins, Teachers, and Students with JWT authentication
- **Department & Faculty** — Organize departments under faculties
- **Course Management** — Create and manage courses with semester assignments, credit hours, and teacher assignments
- **Course Materials** — Teachers can upload PDF files (up to 50 MB) stored in RustFS object storage
- **Student Enrollment** — Enroll students in courses with active/completed/dropped status tracking
- **AI Chatbot** — Conversational assistant powered by a local LLM (Ollama + LangGraph), with async response dispatch via Celery and persistent chat session history
- **Dockerized** — Full-stack deployment with Docker Compose including Postgres, Redis, RustFS, Django, Celery, Ollama, React, and Nginx

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4, React Router v7 |
| Backend | Django 6, Django REST Framework, SimpleJWT |
| AI / Chatbot | LangChain, LangGraph, Ollama (`qwen2.5`) |
| Async Tasks | Celery, Redis 7 |
| File Storage | RustFS (S3-compatible object storage) |
| Database | PostgreSQL 16 |
| Proxy | Nginx (Alpine) |
| Infrastructure | Docker, Docker Compose |

---

## Project Structure

```
school/
├── backend/                  # Django backend
│   ├── authentications/      # Custom user model, JWT auth endpoints
│   ├── teacher/              # Teacher profiles
│   ├── student/              # Student profiles
│   ├── department/           # Faculty and department models
│   ├── course/               # Courses and course materials (PDF → RustFS)
│   ├── enrollment/           # Student-course enrollment
│   ├── chatbot/              # AI chatbot with LangGraph agent + Celery tasks
│   ├── config/               # Django settings, URLs, Celery app
│   └── Docker/               # Backend Dockerfile, Ollama entrypoint
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── pages/            # Page components (including ChatbotPage)
│   │   └── api/              # API client functions
│   └── Docker/               # Frontend Dockerfile
├── nginx/                    # Nginx configuration
├── docker-compose.yml
└── .env                      # Environment variables
```

---

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- (Optional) NVIDIA GPU with [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html) for GPU-accelerated Ollama

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd school
```

### 2. Configure environment variables

Copy the example and update the values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# PostgreSQL
POSTGRES_DB=schoolmanagement
POSTGRES_USER=my_db_user
POSTGRES_PASSWORD=my_secure_password
SQL_HOST=db
SQL_PORT=5432

# Django
DEBUG=1
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=*

# Frontend
VITE_API_BASE=https://api.ajayupadhaya.com.np

# Ollama
OLLAMA_BASE_URL=http://ollama:11434
CHAT_MODEL=qwen2.5:latest

# RustFS S3-compatible object storage
RUSTFS_ACCESS_KEY=schoolrustfs
RUSTFS_SECRET_KEY=your-local-secret
RUSTFS_BUCKET_NAME=school-media
RUSTFS_ENDPOINT=rustfs:9000
RUSTFS_USE_HTTPS=0

# Celery (Redis broker)
CELERY_BROKER_URL=redis://redis:6379/0
CELERY_RESULT_BACKEND=redis://redis:6379/0
```

> **Important:** Change `SECRET_KEY`, `POSTGRES_PASSWORD`, and `RUSTFS_SECRET_KEY` before deploying to production. Set `DEBUG=0` in production.

### 3. Start the application

```bash
docker compose up --build
```

This will:
1. Start PostgreSQL and wait for it to be healthy
2. Start Redis (Celery broker/result backend)
3. Start RustFS; the backend and Celery worker initialize the bucket and public-read policy
4. Run Django migrations and start the development server on port `8000`
5. Start the Celery worker (2 concurrent workers) for async LLM tasks
6. Pull and start Ollama, then download the `qwen2.5` model
7. Start the React dev server on port `5173`
8. Start Nginx on port `80` as a reverse proxy

### 4. Create a superuser

```bash
docker compose exec backend python manage.py createsuperuser
```

### 5. Access the app

| Service | URL |
|---|---|
| Frontend (via Nginx) | http://localhost |
| Frontend (direct) | http://localhost:5173 |
| Backend API | http://localhost:8000/api/ |
| Django Admin | http://localhost:8000/admin/ |
| RustFS Console | http://localhost:9001 |
| RustFS S3 API | http://localhost:9000 |
| Ollama | http://localhost:11435 |

---

## API Endpoints

All endpoints are prefixed with `/api/`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/login/` | Obtain JWT access + refresh tokens |
| POST | `/api/refresh/` | Refresh access token |
| POST | `/api/logout/` | Blacklist refresh token (logout) |
| GET | `/api/me/` | Get current user profile |
| GET | `/api/users/` | List all users (admin) |
| GET/PUT/DELETE | `/api/users/<id>/` | User detail |

### Courses

| Method | Endpoint | Description |
|---|---|---|
| GET/POST | `/api/courses/` | List / create courses |
| GET/PUT/DELETE | `/api/courses/<id>/` | Course detail |
| POST | `/api/courses/<id>/materials/` | Upload PDF material (stored in RustFS) |

### Departments

| Method | Endpoint | Description |
|---|---|---|
| GET/POST | `/api/departments/` | List / create departments |
| GET/PUT/DELETE | `/api/departments/<id>/` | Department detail |

### Enrollment

| Method | Endpoint | Description |
|---|---|---|
| GET/POST | `/api/enrollments/` | List / create enrollments |
| GET/PUT/DELETE | `/api/enrollments/<id>/` | Enrollment detail |

### Chatbot

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat/` | Dispatch message to Celery worker, returns `task_id` (202) |
| GET | `/api/chat/status/<task_id>/` | Poll for LLM reply |
| GET | `/api/sessions/` | List all chat sessions |
| GET | `/api/sessions/<uuid>/` | Get a session with its messages |

**Chat flow (async):**

1. `POST /api/chat/` — saves the user message and dispatches an async Celery task:
```json
// Request
{ "message": "What courses are available?", "session_id": "optional-uuid" }

// Response 202
{ "session_id": "uuid", "task_id": "celery-task-id" }
```

2. `GET /api/chat/status/<task_id>/` — poll until `status` is `done` or `failed`:
```json
// Pending / in-progress
{ "status": "pending" }
{ "status": "processing" }

// Done
{ "status": "done", "reply": "Here are the available courses..." }

// Failed
{ "status": "failed", "detail": "The chatbot model is unavailable." }
```

The Celery task (`generate_chat_response`) retries up to 3 times with a 5-second backoff if the LLM call fails.

---

## Data Models

### User
- Email-based login (no username required)
- Roles: `ADMIN`, `TEACHER`, `STUDENT`
- Phone number (optional)

### Faculty → Department → Course
- Faculty has many Departments
- Department has many Courses
- Course has a semester (1–8), credit hours, and an assigned Teacher

### CourseContent (Course Materials)
- PDF-only uploads (validated by extension and size, max 50 MB)
- Files are stored in RustFS under the `course_materials/` prefix
- `file_url` property returns the public RustFS URL served through Nginx (`/files/`)

### Enrollment
- Links a StudentProfile to a Course
- Status: `ACTIVE`, `COMPLETED`, `DROPPED`
- Unique constraint prevents duplicate enrollments

### ChatSession / ChatMessage
- Each session has a UUID that doubles as the LangGraph `thread_id`
- Messages store role (`user` / `assistant`) and content
- Assistant messages are persisted on the first successful `status` poll

---

## RustFS — File Storage

Course material PDFs are stored in [RustFS](https://rustfs.com/), an S3-compatible object storage service. Django uses `django-storages` with the `S3Boto3Storage` backend to read and write files transparently.

- The backend and Celery worker initialize the bucket (`school-media`) and public-read bucket policy on startup
- Files are served publicly via Nginx at `/files/<object-path>` (Nginx proxies to `rustfs:9000/school-media/`)
- The RustFS web console is available at http://localhost:9001 for browsing and managing stored objects

**Key settings:**
```env
RUSTFS_ACCESS_KEY=schoolrustfs
RUSTFS_SECRET_KEY=your-local-secret
RUSTFS_BUCKET_NAME=school-media
RUSTFS_ENDPOINT=rustfs:9000    # internal Docker hostname
RUSTFS_USE_HTTPS=0
RUSTFS_PUBLIC_HOST=localhost/files
```

---

## Celery — Async Task Queue

LLM inference can be slow, so chatbot responses are handled asynchronously via [Celery](https://docs.celeryq.dev/) with Redis as the broker and result backend.

**Architecture:**
```
Client → POST /api/chat/ → Django (saves user message, dispatches task) → Redis
                                                                              ↓
Client ← 202 { task_id }                                              Celery Worker
                                                                              ↓
Client → GET /api/chat/status/<task_id>/ → Redis result  ← LLM (Ollama)
```

- The Celery worker runs as a separate `celery_worker` container with `--concurrency=2`
- Tasks retry up to 3 times with a 5-second delay on LLM failures
- Redis is also used as the result backend so status polling always reads from the same store

**Key settings:**
```env
CELERY_BROKER_URL=redis://redis:6379/0
CELERY_RESULT_BACKEND=redis://redis:6379/0
```

To view Celery worker logs:
```bash
docker compose logs -f celery_worker
```

---

## Chatbot Architecture

The chatbot uses [LangGraph](https://langchain-ai.github.io/langgraph/) to manage conversation state:

- A `StateGraph` with a single `chatbot` node calls the local Ollama model on each turn
- `MemorySaver` checkpointer keeps conversation history in memory per `thread_id`
- The system prompt is loaded from `backend/chatbot/prompt/systeam.txt`
- Model and Ollama URL are configurable via environment variables (`CHAT_MODEL`, `OLLAMA_BASE_URL`)
- The LLM call is offloaded to a Celery worker so the HTTP layer stays non-blocking

To change the model, update `CHAT_MODEL` in your `.env`:
```env
CHAT_MODEL=llama3.1:latest
```

---

## Development

### Running without Docker

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Start a Celery worker (requires Redis running locally):
```bash
celery -A config worker --loglevel=info
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Useful commands

```bash
# View logs for a specific service
docker compose logs -f backend
docker compose logs -f celery_worker

# Run Django management commands
docker compose exec backend python manage.py <command>

# Rebuild a single service
docker compose up --build backend

# Stop everything
docker compose down

# Stop and remove volumes (resets database, RustFS data, and Redis)
docker compose down -v
```

---

## Environment Variables Reference

| Variable | Description | Default |
|---|---|---|
| `POSTGRES_DB` | Database name | `schoolmanagement` |
| `POSTGRES_USER` | Database user | — |
| `POSTGRES_PASSWORD` | Database password | — |
| `SQL_HOST` | Database host | `db` |
| `SQL_PORT` | Database port | `5432` |
| `SECRET_KEY` | Django secret key | `change-me` |
| `DEBUG` | Django debug mode (`1`/`0`) | `0` |
| `ALLOWED_HOSTS` | Comma-separated allowed hosts | `*` |
| `VITE_API_BASE` | Backend URL for frontend API calls | `https://api.ajayupadhaya.com.np` |
| `OLLAMA_BASE_URL` | Ollama service URL | `http://ollama:11434` |
| `CHAT_MODEL` | LLM model name for chatbot | `qwen2.5:latest` |
| `RUSTFS_ACCESS_KEY` | RustFS access key | — |
| `RUSTFS_SECRET_KEY` | RustFS secret key | — |
| `RUSTFS_BUCKET_NAME` | RustFS bucket for file uploads | `school-media` |
| `RUSTFS_ENDPOINT` | RustFS host:port (internal) | `rustfs:9000` |
| `RUSTFS_USE_HTTPS` | Use HTTPS for RustFS (`1`/`0`) | `0` |
| `RUSTFS_PUBLIC_HOST` | Public hostname for file URLs | `localhost/files` |
| `CELERY_BROKER_URL` | Redis URL for Celery broker | `redis://redis:6379/0` |
| `CELERY_RESULT_BACKEND` | Redis URL for Celery results | `redis://redis:6379/0` |

---

## GPU Support

The Ollama service is configured for NVIDIA GPU acceleration. If you don't have an NVIDIA GPU, remove the `deploy` block from the `ollama` service in `docker-compose.yml`:

```yaml
# Remove this block if no NVIDIA GPU is available
deploy:
  resources:
    reservations:
      devices:
        - driver: nvidia
          count: all
          capabilities: [gpu]
```

Ollama will fall back to CPU inference automatically.
