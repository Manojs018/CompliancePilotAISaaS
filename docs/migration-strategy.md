# Prisma Migration Strategy

CompliancePilot AI keeps Prisma as the schema contract and migration generator for the relational model, while the FastAPI runtime uses SQLAlchemy for request handling.

## Recommended Workflow

1. Update `prisma/schema.prisma` first.
2. Generate a migration with Prisma.
3. Commit the generated migration files.
4. Apply migrations in CI/CD with `prisma migrate deploy`.
5. Keep the Python SQLAlchemy models aligned with the Prisma schema.

## Notes

- The Prisma schema is the normalized source of truth for database shape.
- The backend service layer should treat the schema as canonical and avoid ad-hoc table drift.
- For production, migrate through an automated pipeline, not manual database edits.
