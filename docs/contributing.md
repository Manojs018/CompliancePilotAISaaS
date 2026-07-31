# Contributing Guide

## Principles

- Keep changes modular and production-oriented.
- Prefer typed contracts and explicit validation.
- Guard every org-scoped endpoint with authorization checks.
- Keep agent logic deterministic and inspectable.

## Workflow

1. Update the relevant phase in `docs/task-list.md`.
2. Make the smallest coherent change that advances the build.
3. Run syntax checks or tests when possible.
4. Document anything the next contributor needs to know.

## Code Style

- TypeScript in the frontend.
- Python 3.12 with FastAPI on the backend.
- Keep naming consistent with the existing domain language.
- Avoid placeholder implementations unless they are explicitly called out as stubs.
