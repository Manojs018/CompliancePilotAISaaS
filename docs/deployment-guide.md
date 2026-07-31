# Deployment Guide

## Frontend

- Deploy `apps/web` to Vercel.
- Set `NEXT_PUBLIC_API_BASE_URL` to the deployed API URL.
- Enable preview deployments for pull requests.

## Backend

- Deploy `apps/api` to Railway or Render.
- Configure the production PostgreSQL URL.
- Set `JWT_SECRET`, `REDIS_URL`, and `OPENAI_API_KEY` in environment variables.

## Data Layer

- Run database migrations before first production traffic.
- Keep a rolling backup of PostgreSQL.
- Use Redis for jobs and rate limiting.

## Docker

- Use `docker compose up` for local development.
- The compose file includes PostgreSQL, Redis, API, and web services.

## Release Checklist

1. Verify auth flows.
2. Verify repository connection and scan flow.
3. Verify issue filtering and report exports.
4. Verify notifications and audit logging.
5. Confirm production secrets are rotated and stored securely.
