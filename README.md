# Parley

Parley is an AI conversation desk. It pairs a real-time chat workspace with saved conversation history, per-account personalization, response ratings, and an admin analytics view. The interface is built around a warm editorial look rather than the usual chat app layout.

## Features

- JWT registration and login with hashed passwords
- Responsive chat UI with conversation history and message timestamps
- Real-time messaging over Socket.io, with a REST fallback
- AI replies from OpenAI, or a built-in offline reply engine
- Personalization: assistant name, theme, and conversation tone
- 1–5 star ratings and optional written feedback on AI replies
- Admin analytics: totals, average rating, seven-day activity, rating spread, recent accounts
- Conversation rename-by-first-message, deletion, and per-user isolation

## Stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 14 (Pages Router), React 18, Tailwind CSS 3 |
| Backend | Node.js, Express 4, Socket.io 4 |
| Database | MongoDB with Mongoose, local JSON store fallback |
| Auth | JWT, bcryptjs |
| AI | OpenAI Chat Completions API, local rule-based fallback |

## Project structure

```
.
├── backend
│   ├── config        environment, database connection, data store
│   ├── controllers   auth, chat, admin request handlers
│   ├── middleware    auth guards, validation, errors, rate limits
│   ├── models        User, Conversation, Message schemas
│   ├── routes        /api/auth, /api/chat, /api/admin
│   ├── services      AI replies, message flow, Socket.io
│   └── server.js
├── frontend
│   ├── components    Brand, AuthForm, Sidebar, ChatMessage, Composer, SettingsPanel
│   ├── pages         landing, login, register, chat, admin
│   ├── services      API clients for auth, chat, admin
│   ├── styles        global styles and design tokens
│   └── utils         API request, session, socket, theme, formatting helpers
└── package.json      root scripts for running both apps
```

## Getting started

Requirements: Node.js 18 or newer. MongoDB and an OpenAI key are optional.

```bash
npm install
npm run install:all
npm run dev
```

The frontend runs at `http://localhost:3000` and the API at `http://localhost:5000`.

### Environment

Copy the example files if you want to override the defaults:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `MONGODB_URI` | empty | MongoDB connection string; empty uses the local store |
| `JWT_SECRET` | development secret | Token signing key; change for any shared deployment |
| `JWT_EXPIRES_IN` | `7d` | Session lifetime |
| `CLIENT_URL` | `http://localhost:3000` | Allowed CORS origin |
| `OPENAI_API_KEY` | empty | Enables live AI replies |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model used for completions |
| `ADMIN_EMAIL` | empty | Account promoted to admin on registration |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Frontend REST base URL |
| `NEXT_PUBLIC_SOCKET_URL` | `http://localhost:5000` | Frontend Socket.io URL |

### Demo mode

The app runs without external services:

- If `MONGODB_URI` is missing or MongoDB is unreachable, data is kept in `backend/data/store.json`. The file is created on first write and is ignored by git.
- If `OPENAI_API_KEY` is missing, replies come from a local engine that handles greetings, capability questions, code/debug prompts, jokes, time, and tone-aware fallbacks.

### Admin access

The first registered account becomes an admin. If `ADMIN_EMAIL` is set, that address is also registered as an admin. Admin accounts can open `/admin`.

## API

All chat and admin routes require `Authorization: Bearer <token>`.

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service status and AI mode |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` | Current account |
| `PATCH` | `/api/auth/preferences` | Update assistant name, theme, tone |
| `GET` | `/api/chat/conversations` | List the user's conversations |
| `POST` | `/api/chat/conversations` | Start a conversation |
| `GET` | `/api/chat/conversations/:id` | Conversation with messages |
| `DELETE` | `/api/chat/conversations/:id` | Delete a conversation |
| `POST` | `/api/chat/conversations/:id/messages` | Send a message and get a reply |
| `PATCH` | `/api/chat/messages/:id/rating` | Rate an AI message |
| `GET` | `/api/admin/analytics` | Admin-only analytics |

### Socket.io

The client authenticates with `auth: { token }`.

| Event | Direction | Description |
| --- | --- | --- |
| `conversation:join` | client → server | Join a conversation room |
| `conversation:leave` | client → server | Leave a conversation room |
| `message:send` | client → server | Send a message, with acknowledgement |
| `message:new` | server → client | New user or AI message |
| `ai:typing` | server → client | AI typing indicator |
| `conversation:updated` | server → client | Sidebar preview and title update |
| `chat:error` | server → client | Message failure details |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run API and frontend together |
| `npm run install:all` | Install backend and frontend dependencies |
| `npm run build` | Production build of the frontend |
| `npm start` | Run both apps in production mode |

Backend and frontend also have their own `dev`, `build`, and `start` scripts.
