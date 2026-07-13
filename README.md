# Messenger

A real-time text messenger built with React, NestJS, and Socket.io.

## Prerequisites

- Node.js 18+
- Docker & Docker Compose
- npm or yarn

## Getting Started

### 1. Start the database

```bash
docker-compose up -d
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the server

```bash
cd apps/server
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Start the development servers

```bash
# From root directory
npm run dev
```

Or start them separately:

```bash
# Terminal 1 - Backend
cd apps/server
npm run dev

# Terminal 2 - Frontend
cd apps/web
npm run dev
```

### 5. Open the app

Visit http://localhost:5173

## Project Structure

```
messenger/
├── apps/
│   ├── server/       # NestJS backend
│   └── web/          # React frontend
├── packages/
│   └── shared/       # Shared types and utilities
├── docker-compose.yml
└── package.json
```

## Features

- User registration and authentication
- Real-time messaging with Socket.io
- Online/offline status indicators
- Typing indicators
- Create direct and group chats
- Search for users

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Zustand, Socket.io-client
- **Backend**: NestJS, Prisma, PostgreSQL, Socket.io, JWT
- **DevOps**: Docker, Turborepo
