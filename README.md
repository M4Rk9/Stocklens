# StockLens - Multi-User Paper Trading Simulator

StockLens is a full-stack educational trading simulator. Users create private accounts, receive **$10,000 in virtual cash**, research US stocks, execute paper trades, and track their own portfolio and trading history.

## Features

- Email/password registration and login
- Argon2 password hashing and expiring JWT access tokens
- Isolated user accounts, balances, holdings, trades, and watchlists
- $10,000 starting balance for every new user
- Server-side buy/sell validation and PostgreSQL row locking
- Weighted average cost basis, realized P/L, and unrealized P/L
- US stock search, historical charts, MA20/50/200, RSI, volatility, and returns
- Portfolio allocation chart and immutable trade history
- Responsive dark dashboard with educational explanations
- Alembic migrations, Docker deployment, and Render blueprint

## Architecture

```text
Vercel: Next.js 15 + TypeScript + React Query + Recharts
                              |
                         JWT REST API
                              |
Render: FastAPI + SQLAlchemy + yfinance + pandas
                              |
                    Managed PostgreSQL
```

Public stock research endpoints require no account. Portfolio, orders, trades, and watchlists require a bearer token and always filter by the authenticated user ID.

## Local Setup

```powershell
npm.cmd install
npm.cmd install --prefix frontend
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
copy .env.example .env
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, and sign in. API documentation is at [http://localhost:8000/docs](http://localhost:8000/docs).

## Environment Variables

Backend:

```env
DATABASE_URL=postgresql+psycopg://user:password@host:5432/stocklens
CORS_ORIGINS=https://your-project.vercel.app
JWT_SECRET=generate-a-random-secret-with-at-least-32-bytes
ACCESS_TOKEN_MINUTES=1440
```

Frontend:

```env
NEXT_PUBLIC_API_URL=https://your-api.onrender.com/api/v1
```

Generate a secret locally with:

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
```

## Deploy to GitHub, Render, and Vercel

1. Push the complete repository to GitHub.
2. In Render, create a Blueprint from the repository. `render.yaml` provisions the FastAPI Docker service and PostgreSQL database.
3. Set Render's `CORS_ORIGINS` to the final Vercel URL.
4. Confirm the Render health endpoint returns `{"status":"healthy"}`.
5. In Vercel, import the same GitHub repository and set **Root Directory** to `frontend`.
6. Add `NEXT_PUBLIC_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api/v1` in Vercel.
7. Deploy Vercel, then update Render's `CORS_ORIGINS` if the production domain changed.

The backend container runs `alembic upgrade head` before starting, so a fresh production database receives the required schema automatically.

The checked-in Blueprint uses Render's persistent paid starter tiers. For a short-lived portfolio demo you can change both plans to `free`, but Render currently spins down free web services and expires free PostgreSQL databases after 30 days, so that option is not suitable for a durable public application.

## Commands

| Command | Purpose |
| --- | --- |
| `npm.cmd run dev` | Run frontend and API locally |
| `npm.cmd run build` | Production frontend build |
| `npm.cmd run lint` | Frontend lint |
| `npm.cmd test` | Authentication, isolation, and trading tests |
| `.\.venv\Scripts\python.exe -m alembic upgrade head` | Apply database migrations |
| `docker compose up --build` | Run the complete local stack |

## API Overview

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/auth/me` | Authenticated |
| GET | `/api/v1/stocks/search?q=AAP` | Public |
| GET | `/api/v1/stocks/AAPL/history?range=1Y` | Public |
| POST | `/api/v1/orders/buy` | Authenticated |
| POST | `/api/v1/orders/sell` | Authenticated |
| GET | `/api/v1/portfolio` | Authenticated |
| GET | `/api/v1/holdings` | Authenticated |
| GET | `/api/v1/trades` | Authenticated |
| GET/POST/DELETE | `/api/v1/watchlist` | Authenticated |

## Security Notes

- Passwords are never stored directly; Argon2 hashes are persisted.
- JWT secrets come from environment configuration and are not committed.
- Database queries scope private records to the authenticated user.
- React Query caches are cleared during logout and account changes.
- PostgreSQL row locks serialize balance-changing orders for a user.

For a higher-risk commercial product, add email verification, password reset, refresh-token rotation, rate limiting, audit monitoring, and a licensed market-data provider.

> StockLens uses virtual funds and is not financial advice.
