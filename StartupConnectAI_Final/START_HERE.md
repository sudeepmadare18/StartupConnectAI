# Startup Connect AI — Complete Build Package

Startup Connect AI is a two-module business ecosystem platform built with React + Vite, FastAPI and PostgreSQL.

## Included modules

- **Module 3 — Market Connect:** business profiles, marketplace listings, customer enquiries, enquiry status and two-way messaging.
- **Module 4 — Industry Connect:** industrial association profiles, company discovery, membership workflows, industrial challenges, startup proposals, association review and proposal tracking.

Five user roles are supported in the application: Customer, Startup, Business Organization, Industrial Association and Member Company.

## Before starting

Install:
- Python 3.13 (with the Windows `py` launcher)
- Node.js 22.18 or later and npm
- PostgreSQL 16 or later

## Setup on Windows

1. Extract the ZIP to a normal writable folder, for example `C:\StartupConnectAI-Final`.
2. Start PostgreSQL and create a database named `startup_connect_ai`.
3. Double-click `setup_windows.bat` and wait for dependency installation to finish.
4. Open `backend\.env` and set your own PostgreSQL password and a long random `SECRET_KEY`. Never share this file.
5. Double-click `run_windows.bat`. It applies Alembic migrations, starts the backend and frontend in separate terminals, then opens the website.

## Local URLs

- Website: http://127.0.0.1:5173
- API health: http://127.0.0.1:8000/health
- API documentation: http://127.0.0.1:8000/docs

## Project structure

- `backend/` — FastAPI application, SQLAlchemy models, services, API endpoints and Alembic migrations.
- `frontend/` — React application, role-based routes, dashboards, pages, API client and animations.
- `docs/PROJECT_AUDIT_AND_DEMO.md` — module workflow map, verification status, release gates and trainer demonstration order.

## Important

- Keep `backend\.env` private. The ZIP intentionally contains only `.env.example`.
- Back up an existing PostgreSQL database before applying migrations.
- Keep the backend and frontend terminal windows open while using the application.
- The release audit document clearly distinguishes workflows previously demonstrated from tests that still require a clean Windows/PostgreSQL verification.
