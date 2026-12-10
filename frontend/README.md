# Internship Application Tracker (frontend)

Vite + React + React Router + Tailwind CSS v4 + Recharts + react-icons (Tabler, `react-icons/tb`).
Login: Supabase Auth. Data: C# ASP.NET Core API. Live notifications: SignalR.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (same folder) and check the values.
3. Start the C# API (`dotnet run` in the backend folder, http://localhost:5120).
4. Start the frontend:
   ```bash
   npm run dev
   ```
   Open http://localhost:5173

Other commands: `npm run build` (production build in `dist/`), `npm run preview` (serve the build).

## Accounts

- **Students and Employers** register on `/register`. New employers start as *Pending* until the Placement Officer approves them.
- **Placement Officers** are created by an admin in Supabase (Authentication > Add user), then given a row in `users` + `placement_officers` with SQL.
- While testing, turn off **Supabase > Authentication > Providers > Email > Confirm email**.

## Folder structure

```
src/
  components/   layout (Sidebar, Topbar), ui (Button, DataGrid, Modal ...), application (shared detail page)
  pages/        auth/, student/, employer/, officer/
  services/     ALL server calls (one file per area) + supabaseClient, apiClient, realtime
  context/      AppContext: logged-in user, toasts, refresh, live notifications
  routes/       route table + role guard
  utils/        status rules, dates, CSV export, departments
  index.css     the ONLY place for colors, radius and font (Tailwind @theme)
```

## Re-theming

Edit only the `@theme` block in `src/index.css`.

## API contract (what the C# API must provide)

- Every request sends `Authorization: Bearer <Supabase access token>`; the API knows the user from the token.
- JSON field names are **snake_case**. Errors return `{ "message": "..." }` with a 4xx status.
- "Role-aware" means the API filters by the caller's role (Student / Employer / Placement Officer).

### Account (`AccountController`, any logged-in user)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/me` | | `{ user_id, email, full_name, role_id, role_name, is_active, created_at }` |
| GET | `/api/me/student-profile` | | `{ user_id, full_name, email, enrollment_no, department, cgpa, skills, current_cv_id }` |
| PUT | `/api/me/student-profile` | `{ full_name, department, cgpa, skills }` | 204 |
| GET | `/api/me/employer-profile` | | `{ user_id, full_name, email, company_name, status, reviewed_by }` |
| GET | `/api/me/cvs` | | `[{ cv_id, student_id, file_name, storage_path, uploaded_at, is_current }]` newest first |
| POST | `/api/me/cvs` | multipart, field `file` (PDF/DOC/DOCX, max 5 MB) | `{ cv_id }` (becomes current) |
| PUT | `/api/me/cvs/{cv_id}/current` | | 204 |
| GET | `/api/cvs/{cv_id}/url` | | `{ url }` short-lived signed link (student: own, employer: own applicants, officer: all) |
| GET | `/api/me/notifications` | | `[{ notification_id, user_id, application_id, message, is_read, created_at }]` newest first |
| PUT | `/api/me/notifications/{id}/read` | `{ is_read }` | 204 |
| PUT | `/api/me/notifications/read-all` | | 204 |
| GET | `/api/me/student-stats` | | `{ applied, shortlisted, interviews, selected }` |
| GET | `/api/me/employer-stats` | | `{ active_postings, total_applicants, pending_review, selected, by_status: [{ status, count }] }` |

### Internships (`InternshipsController`)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/internships` | | role-aware list of internships + `company_name` (Student: Approved only) |
| POST | `/api/internships` | `{ title, description, location, mode, positions, closing_date }` | created posting (Pending). Employer must be Approved (BR-7) |
| PUT | `/api/internships/{id}` | same as POST | updated posting (back to Pending). Own postings only; positions >= positions_filled |
| PUT | `/api/internships/{id}/review` | `{ status: "Approved" \| "Rejected" }` | 204 (Officer) |

### Applications (`ApplicationsController`)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/applications?internship_id=` | | role-aware list: application + `internship_title, company_name, employer_id, student_name`, `profile_snapshot` as an object |
| GET | `/api/applications/{id}` | | the above + `internship` (object), `history` (`[... , changed_by_name]`), `interview` (latest or null), `cv` |
| POST | `/api/applications` | `{ internship_id, cv_id, cover_note }` | created application. Checks BR-1, BR-2, BR-7; saves the BR-6 snapshot |
| PUT | `/api/applications/{id}/status` | `{ status }` | 204. BR-4 transitions (student: Withdrawn only), BR-5 capacity |
| PUT | `/api/applications/{id}/interview` | `{ scheduled_at (UTC ISO), mode, location_or_link }` | 204. Shortlisted -> Interview Scheduled |
| GET | `/api/interviews` | | role-aware: interview + `student_id, employer_id, student_name, internship_title, company_name, application_status`, soonest first |

### Admin (`AdminController`, Placement Officer only)
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/admin/employers` | | `[{ user_id, company_name, status, reviewed_by, full_name, email }]` |
| PUT | `/api/admin/employers/{user_id}/review` | `{ status }` | 204 |
| GET | `/api/admin/users` | | users + `role_name` |
| PUT | `/api/admin/users/{user_id}/active` | `{ is_active }` | 204 |
| GET | `/api/admin/stats` | | `{ students, employers, pending_approvals, applications, selected, funnel: [{ stage, count }] }` |
| GET | `/api/admin/report` | | `[{ employer_id, company_name, postings, applicants, selected }]` |

### Real-time (`NotificationHub`)
- Hub URL: `/hubs/notifications` (token sent as `access_token` query parameter by the SignalR client).
- Server sends event **`notification`** with the notification object to the affected user.
