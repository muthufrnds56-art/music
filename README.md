# AudioVault

AudioVault - Multilingual Music Streaming Platform

Tagline: One Rhythm. Every Language.

## Phase 1 Status

This repository is scaffolded as a MERN full-stack project:

- `client`: React, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React
- `server`: Node.js, Express, MongoDB, Mongoose, JWT-ready API foundation
- `server/services/musicApiService.js`: backend-only Jamendo integration foundation

## Install

```bash
npm run install:all
```

## Environment

Create `server/.env` from `.env.example`.

```bash
cp .env.example server/.env
```

Set `MONGODB_URI`, `JWT_SECRET`, and `MUSIC_API_KEY`.

## Run

```bash
npm run dev
```

Client: http://localhost:5173

Server: http://localhost:5000

Health check: http://localhost:5000/api/health

## Music API

AudioVault currently uses Apple's official iTunes Search API for free music search and legal 30-second preview playback. It does not require an API key. Preview audio is streamed from the `previewUrl` returned by the API and should be shown with iTunes courtesy/source links.
