# StockLens Project Documentation

## Overview

StockLens is a deployable multi-user paper trading platform. Each registered user receives an isolated $10,000 virtual account and can research US equities, buy and sell simulated shares, manage a watchlist, and review portfolio performance.

## Architecture

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS, TanStack React Query, Recharts
- **Backend:** FastAPI, Pydantic, SQLAlchemy, JWT, Argon2
- **Analytics:** yfinance, pandas, NumPy
- **Persistence:** SQLite in development, PostgreSQL in production
- **Operations:** Alembic migrations, Docker, Render Blueprint, Vercel frontend

The browser sends a JWT bearer token for private API requests. FastAPI resolves the token to a `User`; all private queries include that user's ID. Financial calculations and mutations remain server-side.

## Authentication Flow

1. Registration validates the email and password.
2. The password is hashed with Argon2.
3. The API creates a user and a $10,000 account in one transaction.
4. The API returns an expiring signed JWT.
5. The frontend restores the session through `/auth/me` and redirects anonymous users to `/login`.
6. Logout clears the token and all user-specific query caches.

## Database Schema

- `users`: unique email, display name, Argon2 password hash, creation time
- `user_accounts`: one-to-one user account, cash balance, realized P/L
- `user_holdings`: user-owned ticker, quantity, weighted average price; unique per user/ticker
- `user_trades`: immutable user-owned buy/sell execution ledger
- `user_watchlist_items`: unique saved ticker per user

All owned records use foreign keys with cascade deletion. Alembic migrations `20260610_01` and `20260610_02` create the production schema and user-query indexes.

## Trading Integrity

- The API rejects non-positive quantities, invalid tickers, overspending, and overselling.
- Buy orders update weighted average cost.
- Sell orders calculate realized P/L against average cost.
- Account and holding rows are selected with `FOR UPDATE` in PostgreSQL to prevent concurrent overspending.
- Each transaction commits the account, holding, and trade ledger together.

## API Design

Public resources include health checks and stock research. Authentication, portfolio, holdings, trades, orders, and watchlists are protected by the `HTTPBearer` dependency. Unauthorized requests return HTTP 401; duplicate accounts/watchlist entries return 409; invalid trading actions return 400.

## Deployment

The intended production topology is:

1. GitHub hosts the monorepo.
2. Render uses `render.yaml` and `backend/Dockerfile` to deploy FastAPI and PostgreSQL.
3. The container applies Alembic migrations before Uvicorn starts.
4. Vercel deploys the `frontend` directory.
5. `NEXT_PUBLIC_API_URL`, `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGINS` connect the services without committed credentials.

The Render Blueprint selects persistent paid tiers. Free Render PostgreSQL is appropriate only for temporary demonstrations because it currently expires after 30 days.

## Tests

The backend suite verifies indicator calculations, buy/sell accounting, insufficient-funds/share validation, authentication, protected routes, default account creation, and portfolio isolation between users. The frontend is validated through ESLint, strict TypeScript, and the Next.js production build.

## Resume Description

**StockLens - Multi-User Paper Trading Simulator:** A full-stack fintech application where authenticated users receive $10,000 in virtual capital to research US equities, execute validated paper trades, and track isolated portfolios, cost basis, allocation, and realized/unrealized returns. Built with Next.js, TypeScript, FastAPI, PostgreSQL, JWT, Argon2, SQLAlchemy, pandas, and Recharts.

## Resume Bullet Points

- Built a multi-user paper trading platform with Next.js 15, FastAPI, and PostgreSQL, including secure registration, Argon2 password hashing, and JWT route protection.
- Designed user-scoped relational models for accounts, holdings, trade ledgers, and watchlists with foreign keys, uniqueness constraints, and Alembic migrations.
- Engineered atomic order execution with buying-power/share validation, weighted average cost basis, realized P/L, and PostgreSQL row locking for concurrent requests.
- Developed technical-analysis workflows using yfinance, pandas, moving averages, RSI, volatility, daily returns, and responsive Recharts visualizations.
- Created a GitHub-ready deployment architecture using Vercel, Render Docker services, managed PostgreSQL, environment-based secrets, and automated verification.

## Future Improvements

- Email verification, password reset, OAuth, refresh-token rotation, and optional MFA
- Redis-backed rate limiting, quote caching, and session revocation
- Real-time WebSocket prices and live order updates
- Leaderboards and trading challenges
- Broker API integration
- News sentiment analysis
- AI portfolio insights and personalized education
- Decimal monetary columns, transaction fees, slippage, limit orders, and market calendars

## Disclaimer

StockLens is an educational simulator. It does not execute real trades and does not provide financial advice.
