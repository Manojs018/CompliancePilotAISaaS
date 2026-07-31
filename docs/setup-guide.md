# Setup Guide

## Local Development

1. Copy `.env.example` to `.env`.
2. Ensure PostgreSQL and Redis are available.
3. Start dependencies with `docker compose up postgres redis`.
4. Run the API from `apps/api`:

   ```bash
   uvicorn app.main:app --reload
   ```

5. Run the web app from `apps/web`:

   ```bash
   npm install
   npm run dev
   ```

## Demo Credentials

- Email: `founder@compliancepilot.ai`
- Password: `ChangeMe123!`

## Notes

- The backend seeds a demo organization, repository, and scan on first startup.
- The dashboard loads live metrics from `GET /api/v1/overview`.
- Scan, issue, report, and notification endpoints are organized by organization membership.
