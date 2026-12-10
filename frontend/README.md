# JobFolio · Internship Application Tracker

A web app where students apply for internships, employers review applicants, and the Placement Office approves companies and postings.

Course project: SEN-311 Software Construction, BSE-5C, Bahria University Karachi.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS v4, React Router, Recharts |
| Backend | ASP.NET Core (.NET 10) Web API, EF Core, SignalR |
| Database | PostgreSQL on Supabase (13 tables) |
| Auth & files | Supabase Auth (JWT), Supabase Storage (CVs) |

## Roles

- **Student:** browse internships, apply with a CV, track status and interviews, get live notifications.
- **Employer:** post internships, review applicants, shortlist, schedule interviews, select.
- **Placement Officer:** approve companies and postings, manage users, view reports.

## Business rules

| Rule | What it means |
|---|---|
| BR-1 | A student can apply to an internship only once |
| BR-2 | No applications after the closing date; a CV is required |
| BR-3 | Employers only see their own postings and applicants |
| BR-4 | Status changes follow a fixed workflow and every change is logged |
| BR-5 | Selections never exceed the positions, even with simultaneous clicks |
| BR-6 | A snapshot of the profile and CV is saved with each application |
| BR-7 | Only approved employers and approved postings are visible |

## Project structure

```
iat/
├── frontend/   React app (pages, components, services)
└── backend/    ASP.NET Core API (Controllers, Services, Models, DTOs, Hubs)
```

## Run locally

**Requirements:** .NET SDK 10, Node.js 20+, access to the Supabase project.

### Backend

```bash
cd backend
dotnet user-secrets set "ConnectionStrings:Supabase" "Host=...;Port=5432;Database=postgres;Username=...;Password=...;SSL Mode=Require"
dotnet user-secrets set "Supabase:SecretKey" "sb_secret_..."
dotnet run
```

The API runs at `http://localhost:5120`. Check `http://localhost:5120/health/db`.

### Frontend

Create `frontend/.env`:

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_API_URL=http://localhost:5120
```

Then run:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Accounts

- Students and employers register on the Register page. A new employer stays **Pending** until the officer approves the company.
- Placement Officers are created by hand in Supabase (Authentication > Users, then a row in `users` and `placement_officers`).

## API

All endpoints start with `/api` and need a Supabase login token. Live notifications use the SignalR hub at `/hubs/notifications`. The full endpoint list is in `frontend/README.md`.

## Security notes

- Never commit `.env`, the database password or the Supabase secret key. Locally they live in `dotnet user-secrets`; on the host they go in environment variables.
- Enable Row Level Security on all tables before deploying.

## Team

- _Add team member names and enrollment numbers here_
