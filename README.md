# CodePulse - Real-Time Collaborative Code Editor

CodePulse is a full-stack collaborative code editor with real-time multi-user syncing, room management, and distributed backend support.

## Tech Stack

- Frontend: React, Monaco Editor, Tailwind CSS, Framer Motion
- Backend: Node.js, Express, Socket.IO
- Realtime and Scale: Redis + `@socket.io/redis-adapter`
- Optional Persistence: MongoDB (room snapshots/history)
- Deployment: Docker, Docker Compose, Nginx

## Features

- Real-time collaborative editing by room
- Live participant presence and typing indicators
- Versioned update flow with conflict flag support
- Horizontal backend scaling with Redis Pub/Sub adapter
- Responsive modern UI
- Dockerized development and deployment setup

## Project Structure

```text
.
|-- backend/
|   |-- src/
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middlewares/
|   |   |-- models/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- sockets/
|   |   |-- utils/
|   |   |-- app.js
|   |   `-- server.js
|   |-- .env.example
|   |-- Dockerfile
|   `-- package.json
|-- frontend/
|   |-- src/
|   |-- .env.example
|   |-- Dockerfile
|   |-- nginx.conf
|   `-- package.json
|-- deploy/
|   `-- api-gateway.conf
|-- docker-compose.yml
`-- README.md
```

## Backend Environment (`backend/.env`)

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
REDIS_URL=redis://127.0.0.1:6379
USE_MONGO=false
MONGO_URI=mongodb://127.0.0.1:27017/collab_editor
ROOM_TTL_SECONDS=86400
DEFAULT_LANGUAGE=javascript
```

## Frontend Environment (`frontend/.env`)

```env
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

## Run Locally

1. Start Redis on your machine.
2. Run backend:

```bash
cd backend
npm install
npm run dev
```

3. Run frontend in a new terminal:

```bash
cd frontend
npm install
npm run dev
```

## Run with Docker

```bash
docker compose up --build
```

- Frontend: `http://localhost`
- API Gateway: `http://localhost:4000`

Scale backend instances:

```bash
docker compose up --build --scale backend=3
```

## Suggested GitHub Repository Name

`codepulse-collab-editor`
