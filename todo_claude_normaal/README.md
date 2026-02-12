# Todo App - Quick Start Guide

A full-stack todo application with user authentication, task priorities, SQLite database, Svelte frontend, and Go backend.

## Features

- 🔐 User authentication (JWT-based)
- ✅ Task management (Create, Read, Update, Delete)
- 🎯 Task priorities (High, Medium, Low)
- 💾 SQLite database for data persistence
- 🎨 Modern, user-friendly UI with animations
- 📱 Responsive design

## Tech Stack

**Backend:**
- Go 1.21+
- SQLite3
- JWT authentication
- CORS enabled

**Frontend:**
- Svelte
- Vite
- Modern CSS with glassmorphism

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Go dependencies:
```bash
go mod download
```

3. Run the backend server:
```bash
go run .
```

The backend will start on `http://localhost:8080`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Create a new account using the registration form
3. Log in with your credentials
4. Start creating tasks with different priorities!

## API Endpoints

- `POST /api/register` - Register a new user
- `POST /api/login` - Login and get JWT token
- `GET /api/tasks` - Get all tasks for authenticated user
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks?id={id}` - Update a task
- `DELETE /api/tasks?id={id}` - Delete a task
- `PUT /api/tasks/toggle?id={id}` - Toggle task completion

## Database

The SQLite database (`todos.db`) will be automatically created in the backend directory on first run.

## Security Note

⚠️ The JWT secret key is hardcoded for development. In production, use environment variables and a secure secret key.
