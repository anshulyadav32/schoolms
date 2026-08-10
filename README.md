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
