# Gatherly

Gatherly is a TypeScript fullstack app for planning small gatherings and collecting RSVPs. NestJS serves the API; React provides the host dashboard.

## Stack

- **API:** NestJS, class-validator, in-memory store
- **Web:** React 19, Vite, TypeScript
- **Tooling:** npm workspaces

## Features

- Create gatherings with host, location, time, and notes
- Track RSVPs: `going`, `maybe`, `declined`
- Live counts per gathering
- CORS-enabled API for local Vite development
- Seeded demo data on API startup

## Architecture

```
web (React / Vite :5173)
        │
        ▼
api (NestJS :3000)
        │
        ├── HealthController
        └── GatheringsModule
              ├── GatheringsController
              └── GatheringsService (in-memory)
```

## Project layout

```
gatherly/
├── api/                 # NestJS API
│   └── src/gatherings/
├── web/                 # React client
│   └── src/
├── package.json         # workspace scripts
├── LICENSE
└── README.md
```

## Setup

```bash
git clone https://github.com/<your-username>/gatherly.git
cd gatherly

# install both workspaces
npm install --prefix api
npm install --prefix web
```

Optional web env:

```bash
# web/.env
VITE_API_URL=http://localhost:3000
```

## Run

Terminal 1 — API:

```bash
npm run start:dev --prefix api
```

Terminal 2 — web:

```bash
npm run dev --prefix web
```

- Web: http://localhost:5173
- API: http://localhost:3000
- Health: http://localhost:3000/health

## API overview

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Liveness check |
| `GET` | `/api/gatherings` | List gatherings + RSVP counts |
| `POST` | `/api/gatherings` | Create a gathering |
| `GET` | `/api/gatherings/:id` | Get one gathering |
| `PATCH` | `/api/gatherings/:id` | Update a gathering |
| `DELETE` | `/api/gatherings/:id` | Delete a gathering |
| `GET` | `/api/gatherings/:id/rsvps` | List RSVPs |
| `POST` | `/api/gatherings/:id/rsvps` | Add an RSVP |

### Example

```bash
curl -X POST http://localhost:3000/api/gatherings \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Rooftop supper\",\"hostName\":\"Maya\",\"location\":\"Cedar & Vine\",\"startsAt\":\"2026-08-01T19:00:00.000Z\",\"notes\":\"Bring a side.\"}"
```

## Tests

```bash
npm test --prefix api
```

## Build

```bash
npm run build --prefix api
npm run build --prefix web
```

## License

MIT
