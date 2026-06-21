# Inventory & Order Management System

Production-grade FastAPI + React inventory console for products, customers, orders, stock allocation, inventory ledger tracking, analytics, JWT auth, RBAC, Docker, migrations, tests, and Vercel deployment handoff.

## Architecture

Frontend: React 19, Vite, TypeScript, TanStack Query, React Hook Form, Zod, TailwindCSS, Recharts, responsive dashboard UI, dark mode, toasts, guarded routes, error boundary, static CSP/security headers.

Backend: FastAPI, FastAPI CLI runtime, SQLAlchemy 2.0, Pydantic v2, Alembic, PostgreSQL, JWT access/refresh tokens, bcrypt, RBAC, API v1 routing, security headers, CSP, CORS, rate limiting, request-size limits, structured JSON logs, health/readiness/liveness, OpenAPI docs.

Database: PostgreSQL with foreign keys, unique constraints, indexes, audit timestamps, soft deletes, inventory ledger, first-admin bootstrap, transactional order stock allocation and rollback behavior.

The system has no in-memory cache service dependency and no preloaded sample records. A fresh database starts empty, then the first administrator is created through the one-time setup flow.

## Local Docker Setup

```bash
docker compose up --build
```

Open:
- Frontend: http://localhost:8080
- Backend API: http://localhost:8010
- OpenAPI: http://localhost:8010/docs
- First administrator setup: http://localhost:8080/setup

The backend container runs migrations and starts with:

```bash
fastapi run app/main.py --host 0.0.0.0 --port 8000
```

## Local Development

Backend:
```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
$env:DATABASE_URL="postgresql+psycopg://ims:ims@localhost:5432/ims"
$env:SECRET_KEY="replace-with-a-strong-random-secret"
$env:CORS_ORIGINS="http://localhost:5173,http://localhost:8080"
alembic upgrade head
fastapi dev app/main.py
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend
pytest app/tests --cov=app --cov-report=term-missing

cd ../frontend
npm test
npm run build
```

## API Highlights

- `POST /api/v1/auth/bootstrap`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET/POST /api/v1/users`
- `GET/POST/PATCH/DELETE /api/v1/products`
- `GET/POST/PATCH/DELETE /api/v1/customers`
- `GET/POST /api/v1/orders`
- `POST /api/v1/orders/{id}/cancel`
- `GET /api/v1/inventory/ledger`
- `GET /api/v1/dashboard/summary`
- `POST /api/v1/ai/product-insights`
- `POST /api/v1/ai/forecast`
- `POST /api/v1/ai/generate-description`

## Test Scenarios

1. Open `/setup`, create the first administrator with a strong password, and confirm the dashboard loads.
2. Try `/setup` again after the first account exists. API should return `409`.
3. Log out, log in with the administrator, and confirm `/api/v1/auth/me` returns the account.
4. Register a product with a unique SKU, positive stock, price, category, and reorder threshold.
5. Create a product with a duplicate SKU. API should return `409`.
6. Create a product with negative stock. API should return `422`.
7. Create a customer, then try a duplicate email. API should return `409`.
8. Place an order for an in-stock product. Product stock should decrease and the ledger should record `ORDER_ALLOCATION`.
9. Place an order above available stock. API should return `409` and stock should remain unchanged.
10. Cancel a confirmed order. Stock should be restored and the ledger should record `ORDER_CANCELLATION`.
11. Search products/customers and verify pagination response shape.
12. Verify security headers with `curl -I http://localhost:8010/health` and `curl -I http://localhost:8080`.

## Vercel Deployment

Create two Vercel projects from the same GitHub repository.

Backend project:
- Root Directory: `backend`
- Runtime entrypoint: `backend/index.py`
- Python version: `backend/.python-version`
- Required environment variables:
  - `DATABASE_URL`
  - `SECRET_KEY`
  - `CORS_ORIGINS=https://your-frontend-domain.vercel.app`
  - `ENVIRONMENT=production`
  - `RATE_LIMIT=120/minute`
  - `MAX_REQUEST_BYTES=1000000`

Run migrations against the production PostgreSQL database before using the app:

```bash
cd backend
alembic upgrade head
```

Frontend project:
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Required environment variable:
  - `VITE_API_URL=https://your-backend-domain.vercel.app/api/v1`

After both projects are live, update the backend `CORS_ORIGINS` value to the final frontend URL and narrow the frontend CSP `connect-src` in `frontend/vercel.json` to the final backend URL.

## Form Links

- GitHub Repository Link: https://github.com/sainsg333/ims-inventory-order-management
- Backend Docker Hub Image Link: `PENDING - requires Docker Hub credentials`
- Frontend Hosted URL: `PENDING - deploy the frontend Vercel project from /frontend`
- Backend API Hosted URL: `PENDING - deploy the backend Vercel project from /backend`

## Production Checklist

- Use managed PostgreSQL with backups and point-in-time recovery.
- Store secrets in Vercel environment variables or another secret manager, never in Git.
- Use a long random `SECRET_KEY` and rotate it if exposed.
- Restrict `CORS_ORIGINS` to deployed frontend origins.
- Narrow CSP `connect-src` after final API domains are known.
- Run migrations as a release step.
- Keep `/setup` protected by the backend one-time bootstrap guard.
- Enable HTTPS, platform access logs, metrics, and alerting.
