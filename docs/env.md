# Environment variables

See `.env.example` at the repository root.

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | Access token signing secret |
| `JWT_REFRESH_SECRET` | Refresh token signing secret |
| `JWT_ACCESS_TTL` | Access token lifetime (e.g. `15m`) |
| `JWT_REFRESH_TTL` | Refresh token lifetime (e.g. `7d`) |
| `API_PORT` | NestJS listen port (default `3001`) |
| `CORS_ORIGIN` | Allowed browser origin for the Ionic app |

Copy `.env.example` to `.env` before running the API.
