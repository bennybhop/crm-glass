# CRM System

Modern CRM platform with client management, appointments, campaigns, analytics, and admin panel.

## Quick Start

```bash
cp .env.example .env
npm install
docker compose up mongodb redis -d
npm run dev
```

**URLs:**
- Public registration: http://localhost:5173/register
- Online booking: http://localhost:5173/book
- Admin panel: http://localhost:5173/login
- API: http://localhost:3000/api/v1
- Swagger: http://localhost:3000/api/docs

**Default admin:** `admin@crm.local` / `admin123`

## Features

### Core CRM
- Client CRUD with search, filters, tags, import/export CSV
- Appointments with calendar drag-and-drop rescheduling
- Client detail with tabs (info, history, finance)

### Business
- Dashboard with live stats, charts, activity feed
- Finance: payments, expenses, profit tracking
- Analytics with CSV export
- Campaigns: create, manage, delete
- Automation rules with activate/pause
- Notifications with read/unread status

### Admin
- Services, Employees, Branches management
- Users & Roles
- System settings (company, integrations)

### Public
- Online client registration (`/register`)
- Online booking (`/book`) — service, specialist, date/time

## Tech Stack

**Frontend:** React 19, Vite, Tailwind, Shadcn/UI, Framer Motion, React Query, Zustand, @dnd-kit

**Backend:** NestJS, MongoDB, Mongoose, JWT, Swagger

**Infrastructure:** Docker Compose, Redis (ready)

## Project Structure

```
crm-system/
├── apps/frontend/    # React SPA
├── apps/backend/     # NestJS API
├── packages/shared/  # Shared TypeScript types
└── docker-compose.yml
```

## API Endpoints

| Area | Endpoints |
|------|-----------|
| Auth | POST `/auth/login`, `/auth/refresh` |
| Clients | CRUD + `/clients/import`, `/clients/export/all` |
| Appointments | CRUD |
| Public | `/public/register`, `/public/book`, `/public/services` |
| Campaigns | CRUD |
| Automation | CRUD + toggle |
| Finance | GET/POST payments & expenses |
| Analytics | `/analytics/dashboard`, `/analytics/charts` |

## Demo Data

On first run, the system seeds: 5 clients, 4 services, 3 employees, 1 branch, 7 appointments, payments, campaigns, automation rules, and notifications.
