# School Management System

A full-stack school management system with a React frontend and Express + Prisma backend.

## Features

- Student management
- Teacher directory
- Announcements
- Attendance tracking
- Assignment management
- Fee tracking
- Dashboard and analytics UI

## Local development

### 1) Backend

```bash
cd /Users/mac/Desktop/dev/schoolms/backend
npm install
npm run dev
```

Backend runs at:
- http://localhost:5001

### 2) Frontend

```bash
cd /Users/mac/Desktop/dev/schoolms/web
npm install
npm run dev
```

Frontend runs at:
- http://localhost:3000

### 3) Full app with Docker

From the project root:

```bash
docker compose up --build
```

Then open:
- Frontend: http://localhost:3000
- Backend: http://localhost:5001

### 4) Production build

```bash
cd /Users/mac/Desktop/dev/schoolms/web
npm run build
```

### Docker: dev vs production

- Dev (recommended while developing): mounts your local source into containers and runs the dev servers. It preserves a hot-reload experience for both backend and frontend.

```bash
# from project root
docker compose -f docker-compose.yml -f docker-compose.override.yml up --build
```

- Production (build images with compiled assets and run without source mounts):

```bash
# build images with production steps
docker compose build --no-cache
# run detached
docker compose up -d
```

Notes:
- The `docker-compose.override.yml` file is used for developer convenience (mounts, dev `command:` overrides). Use only the base `docker-compose.yml` for deploying images built with `npm run build`.
- If you previously committed build artifacts (e.g., `web/.next/`) they have been removed from tracking and are now in `.gitignore`.


### 5) Prisma database

```bash
cd /Users/mac/Desktop/dev/schoolms/backend
npx prisma migrate dev
```

Or push schema changes directly:

```bash
cd /Users/mac/Desktop/dev/schoolms/backend
npx prisma db push
```
