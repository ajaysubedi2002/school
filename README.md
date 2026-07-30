# School Management System

A full-stack school management system with an integrated AI chatbot. Built with Django REST Framework on the backend, React on the frontend, and powered by a locally-running LLM via Ollama.

---

## Features

- **User Management** — Role-based accounts for Admins, Teachers, and Students with JWT authentication
- **Department & Faculty** — Organize departments under faculties
- **Course Management** — Create and manage courses with semester assignments, credit hours, and teacher assignments
- **Course Materials** — Teachers can upload files and materials to their courses
- **Student Enrollment** — Enroll students in courses with active/completed/dropped status tracking
- **AI Chatbot** — Conversational assistant powered by a local LLM (Ollama + LangGraph), with persistent chat session history
- **Dockerized** — Full-stack deployment with Docker Compose including Postgres, Django, Ollama, React, and Nginx

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4, React Router v7 |
| Backend | Django 6, Django REST Framework, SimpleJWT |
| AI / Chatbot | LangChain, LangGraph, Ollama (`qwen2.5`) |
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
│   ├── course/               # Courses and course materials
│   ├── enrollment/           # Student-course enrollment
│   ├── chatbot/              # AI chatbot with LangGraph agent
│   ├── config/               # Django settings, URLs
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
VITE_API_BASE=http://localhost:8000

# Ollama
OLLAMA_BASE_URL=http://ollama:11434
CHAT_MODEL=qwen2.5:latest
```

> **Important:** Change `SECRET_KEY` and `POSTGRES_PASSWORD` before deploying to production. Set `DEBUG=0` in production.

### 3. Start the application

```bash
docker compose up --build
```

This will:
1. Start PostgreSQL and wait for it to be healthy
2. Run Django migrations and start the development server on port `8000`
3. Pull and start Ollama, then download the `qwen2.5` model
4. Start the React dev server on port `5173`
5. Start Nginx on port `80` as a reverse proxy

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
| POST | `/api/chat/` | Send a message, get a reply |
| GET | `/api/sessions/` | List all chat sessions |
| GET | `/api/sessions/<uuid>/` | Get a session with its messages |

**Chat request body:**
```json
{
  "message": "What courses are available?",
  "session_id": "optional-uuid-to-continue-a-session"
}
```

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

### Enrollment
- Links a StudentProfile to a Course
- Status: `ACTIVE`, `COMPLETED`, `DROPPED`
- Unique constraint prevents duplicate enrollments

### ChatSession / ChatMessage
- Each session has a UUID that doubles as the LangGraph `thread_id`
- Messages store role (`user` / `assistant`) and content

---

## Chatbot Architecture

The chatbot uses [LangGraph](https://langchain-ai.github.io/langgraph/) to manage conversation state:

- A `StateGraph` with a single `chatbot` node calls the local Ollama model on each turn
- `MemorySaver` checkpointer keeps conversation history in memory per `thread_id`
- The system prompt is loaded from `backend/chatbot/prompt/systeam.txt`
- Model and Ollama URL are configurable via environment variables (`CHAT_MODEL`, `OLLAMA_BASE_URL`)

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

# Run Django management commands
docker compose exec backend python manage.py <command>

# Rebuild a single service
docker compose up --build backend

# Stop everything
docker compose down

# Stop and remove volumes (resets database)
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
| `VITE_API_BASE` | Backend URL for frontend API calls | `http://localhost:8000` |
| `OLLAMA_BASE_URL` | Ollama service URL | `http://ollama:11434` |
| `CHAT_MODEL` | LLM model name for chatbot | `qwen2.5:latest` |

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
