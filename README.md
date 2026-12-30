# PlacementPro — MERN Campus Placement Management
Role-based campus recruitment platform with Admin, Placement Officer, Company Recruiter and Student workspaces.

## Run locally
Requirements: Node.js 20.19+ and MongoDB.
1. In PowerShell, run `Set-Location .\backend`.
2. Copy `.env.example` to `.env`; set `MONGO_URI` and a non-empty `JWT_SECRET` (use at least 32 random characters in production).
3. Run `npm install`, then `npm run seed` to create demo accounts and sample data.
4. Run `npm run dev` (API: http://localhost:5000).
5. In a new terminal, run `Set-Location .\frontend; npm install; npm run dev` (UI: http://localhost:5173).

Demo accounts (after seed):
- admin@placementpro.demo / Admin@123
- officer@placementpro.demo / Officer@123
- recruiter@placementpro.demo / Recruiter@123
- student@placementpro.demo / Student@123

## Roles
Admin manages staff, students, companies, recruitment records and the branch options used by dropdowns. Placement Officer manages college students, companies, drives, applications, interviews, results and reports. Each Recruiter is scoped to drives created by their account and manages only those drives, applicants, interviews and results. Student manages their own profile, views eligible open drives, applies once per drive and tracks interviews/results. Public registration creates student accounts only.

Sign in with the assigned email address and password as before; no mail provider or email verification is required. The API requires `JWT_SECRET` and does not fall back to a known development key. Admins can reset a user's password from User Management; users can change their own password through `/auth/password`. Placement notifications are stored in the application. Resumes are stored in `backend/uploads/resumes` by default; configure `UPLOAD_DIRECTORY` if needed.

## Added workflows

- Student resume upload/download (PDF/DOCX, max 5 MB), saved drives, application withdrawal and upcoming interview list.
- Account-scoped recruiter applicant search, bulk pipeline status updates and recruiter team accounts; recruiter-created drives await admin/officer approval.
- Admin-managed branch options populate student, student-management and drive forms. Recruiters can select multiple required skills or add a custom skill; applicants must list every selected skill in their profile.
- Interview scheduling offers common round names, accepts custom round names and reuses saved rounds as options in the workspace.
- Admin/officer CSV student import (up to 500 students), draft drive approval, student announcements and audit history.
- Paginated, role-scoped search and CSV export; formula-injection-safe export values.
- Role-scoped live insight summaries; inactive/expired sessions are rejected and login attempts are rate-limited.

Student CSV imports require `name,email`; optional fields are `password,rollNo,department,branch,graduationYear,cgpa,activeBacklogs,skills`. Separate skills with `|`. If password is omitted, a random initial password is generated and returned once for download by the importing staff member.

To create a local MongoDB dump, install MongoDB Database Tools, set `MONGO_URI` in `backend/.env`, then run:

```powershell
.\backend\scripts\backup.ps1 -OutputDirectory .\backups
```

## Main API endpoints
All endpoints are prefixed with `/api`; protected routes require a bearer token.

| Endpoint | Methods | Access / purpose |
| --- | --- | --- |
| `/auth/register`, `/auth/login`, `/auth/me` | POST, GET | Student registration, sign-in and current user |
| `/auth/password` | PATCH | Change the signed-in user's password |
| `/users` | GET, POST | Admin manages staff accounts |
| `/students` | GET, POST | Student directory; admin/officer creates student records |
| `/students/me` | PATCH | Student updates their own profile |
| `/companies` | GET, POST | Browse companies; admin/officer creates companies |
| `/drives` | GET, POST | Browse drives; authorized staff creates a drive |
| `/drives/:id` | PATCH | Update a drive; recruiter is restricted to their company |
| `/drives/:id/eligibility` | GET | Eligible students for an authorized staff member's drive |
| `/applications` | GET, POST | View scoped applications; students apply to eligible open drives |
| `/applications/:id` | PATCH | Authorized staff updates application status |
| `/interviews` | GET, POST | View scoped interviews and schedule a round |
| `/interviews/:id` | PATCH | Admin/officer/recruiter edits details, feedback or status; recruiters are company-scoped |
| `/results` | GET, POST | View scoped results and record an outcome |
| `/reports/placements` | GET | Admin/officer placement counts and placement rate |
| `/notifications` | GET, PATCH | Own notifications, mark one/all as read |
| `/announcements` | GET, POST | View student notices; admin/officer broadcasts |
| `/files/resumes` | POST | Student uploads a private PDF/DOCX resume |
| `/saved-drives` | GET, POST, DELETE | Student bookmarks open drives |
| `/applications/:id/withdraw` | PATCH | Student withdraws their own application |
| `/applications/bulk-status` | POST | Scoped staff/recruiter pipeline updates |
| `/students/import` | POST | Admin/officer imports a CSV or student list |
| `/drives/:id/approve` | POST | Admin/officer approves a draft drive |
| `/company/members` | POST | Recruiter creates a recruiter for the same company |
| `/search`, `/exports/:type`, `/analytics` | GET | Scoped search, CSV export and role-specific insights |
| `/audit` | GET | Admin-only recent mutation history |

## Testing
From the project root in PowerShell:

```powershell
Set-Location .\backend
npm test
Set-Location ..\frontend
npm run build
```

## Project structure
The backend is organized into `config`, `controllers`, `models`, `routes`, `middleware`, `services` and `utils`. The frontend includes `components`, `pages` (auth and role workspaces), `context`, `hooks` and `services`. The current UI route composition remains in `frontend/src/App.jsx`; the README files in page/layout folders mark the extraction boundaries for further componentization.
