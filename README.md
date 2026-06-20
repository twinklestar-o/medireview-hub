# MediReview Hub

**MediReview Hub** is a secure full-stack healthcare case review management system designed to simulate clinical review and utilization management workflows. The platform helps healthcare operations teams create, assign, review, monitor, and audit case review activities in a structured and privacy-aware environment.

> ⚠️ **Demo Project Notice**  
> This project is built for portfolio and learning purposes only. It does not use real patient data, PHI, PII, or real medical decision-making. All healthcare data in this project must be dummy/anonymized data.

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Core Workflow](#core-workflow)
- [Database Overview](#database-overview)
- [API Overview](#api-overview)
- [Demo Accounts](#demo-accounts)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Security and Privacy Notes](#security-and-privacy-notes)
- [AI-Assisted Feature](#ai-assisted-feature)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Portfolio Highlights](#portfolio-highlights)
- [License](#license)

---

## Overview

MediReview Hub is a healthcare workflow application for managing case reviews, reviewer assignments, review notes, recommendations, SLA tracking, audit logs, notifications, and dashboard analytics.

The system is designed to reflect real-world software engineering concerns in regulated healthcare-style environments, including:

- Role-based access control
- Secure authentication
- Audit readiness
- Data privacy awareness
- Reviewer workflow management
- SLA monitoring
- Dashboard analytics
- Responsible AI-assisted workflow

This project is suitable for showcasing full-stack engineering skills using **React**, **FastAPI/Node.js**, **PostgreSQL**, **JWT authentication**, **RBAC**, and modern dashboard UI development.

---

## Problem Statement

Healthcare review teams often manage large numbers of cases that require careful assignment, documentation, status tracking, and supervisor oversight. Without a centralized system, teams may face:

- Unclear case ownership
- Delayed reviews
- Missing documentation
- Poor SLA visibility
- Limited audit trail
- Inefficient reviewer workload distribution
- Privacy and security risks

MediReview Hub addresses these issues by providing a secure, structured, and traceable case review workflow.

---

## Key Features

### Authentication and Authorization

- Secure login and logout
- JWT-based authentication
- Password hashing
- Protected routes
- Role-based access control for Admin, Supervisor, Reviewer, and Auditor

### Case Management

- Create, view, edit, and manage healthcare review cases
- Assign and reassign reviewers
- Track case status and priority
- Search, filter, sort, and paginate cases
- View detailed case timeline

### Review Workflow

- Reviewer case queue
- Case status transitions
- Review notes
- Final recommendation submission
- Supervisor approval, return, or escalation
- Case completion tracking

### SLA Tracking

- Priority-based due dates
- SLA status calculation
- Due soon and overdue indicators
- SLA dashboard summary
- Case aging visibility

### Dashboard Analytics

- Total active cases
- Cases by status
- Cases by priority
- Reviewer workload
- Overdue cases
- Weekly case volume
- Average completion time
- Recent activity feed

### Audit Log

- Automatic logging for major actions
- Case creation, assignment, updates, notes, recommendations, and decisions
- Filterable audit log table
- Export-ready audit data
- Read-only audit visibility for auditor role

### Notifications

- In-app notification system
- Case assignment alerts
- Due soon alerts
- Overdue alerts
- Supervisor feedback notifications
- Mark as read functionality

### Document Upload Simulation

- Upload dummy supporting documents
- File metadata tracking
- File type and size validation
- Privacy warning before upload

### Optional AI-Assisted Review

- Generate draft review notes
- Generate review checklist
- Suggest missing information
- Human validation required before saving
- AI output labeled as advisory only

---

## User Roles

| Role | Description |
|---|---|
| Admin | Manages users, cases, assignments, reports, and audit logs |
| Supervisor | Oversees review workflow, SLA performance, assignments, and final decisions |
| Reviewer | Reviews assigned cases, adds notes, uploads documents, and submits recommendations |
| Auditor | Has read-only access to cases and audit logs |

---

## Permission Summary

| Feature | Admin | Supervisor | Reviewer | Auditor |
|---|---:|---:|---:|---:|
| Manage users | ✅ | ❌ | ❌ | ❌ |
| Create cases | ✅ | ✅ | ❌ | ❌ |
| View all cases | ✅ | ✅ | ❌ | ✅ |
| View assigned cases | ✅ | ✅ | ✅ | ✅ |
| Assign reviewers | ✅ | ✅ | ❌ | ❌ |
| Add review notes | ✅ | ✅ | ✅ assigned only | ❌ |
| Submit recommendation | ❌ | ❌ | ✅ assigned only | ❌ |
| Approve review | ✅ | ✅ | ❌ | ❌ |
| View dashboard | ✅ | ✅ | ✅ personal | ✅ read-only |
| View audit logs | ✅ | ✅ | ❌ | ✅ |
| Export reports | ✅ | ✅ | ❌ | ✅ |

---

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- React Hook Form
- Zod
- Axios
- Recharts

### Backend

Recommended option:

- Python
- FastAPI
- SQLAlchemy
- Alembic
- Pydantic
- JWT Authentication
- Passlib/Bcrypt
- Pytest

Alternative option:

- Node.js
- Express.js or NestJS
- Prisma ORM
- JWT Authentication
- Jest/Supertest

### Database

- PostgreSQL

### DevOps and Tools

- GitHub
- Postman
- Swagger/OpenAPI
- Docker optional
- GitHub Actions optional
- Vercel for frontend deployment
- Render/Railway/Fly.io for backend deployment
- Supabase/Neon/Railway PostgreSQL for database hosting

---

## System Architecture

```text
+--------------------+
|    React Client    |
|  Vite + TypeScript |
+---------+----------+
          |
          | REST API / JWT
          |
+---------v----------+
|   Backend API      |
| FastAPI / Node.js  |
+---------+----------+
          |
          | ORM
          |
+---------v----------+
|    PostgreSQL      |
| Relational DB      |
+--------------------+
```

Optional AI-assisted workflow:

```text
Reviewer -> Case Detail -> Generate AI Draft -> Human Review/Edit -> Save as Draft Note
```

AI output must never be saved as a final decision without human validation.

---

## Project Structure

Suggested monorepo structure:

```text
medireview-hub/
├── README.md
├── docs/
│   ├── system-specification.md
│   ├── api-specification.md
│   ├── database-schema.md
│   └── screenshots/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── cases/
│   │   │   ├── dashboard/
│   │   │   ├── users/
│   │   │   ├── audit/
│   │   │   ├── reports/
│   │   │   └── notifications/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── routes/
│   │   ├── types/
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   └── main.py
│   ├── alembic/
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
└── docker-compose.yml
```

---

## Core Workflow

### 1. Admin Creates a Case

1. Admin logs in.
2. Admin creates a new healthcare review case.
3. System validates the case data.
4. System creates the case with status `PENDING_ASSIGNMENT`.
5. Audit log is created.

### 2. Supervisor or Admin Assigns Reviewer

1. Supervisor opens the case detail.
2. Supervisor assigns a reviewer.
3. System changes status to `ASSIGNED`.
4. Reviewer receives notification.
5. Assignment event is stored in audit log.

### 3. Reviewer Reviews Case

1. Reviewer opens assigned case.
2. Reviewer changes status to `IN_REVIEW`.
3. Reviewer adds notes and supporting dummy documents.
4. Reviewer submits recommendation.
5. Case status changes to `REVIEW_SUBMITTED`.

### 4. Supervisor Makes Final Decision

1. Supervisor reviews submitted recommendation.
2. Supervisor can approve, return, or escalate.
3. If approved, case status becomes `COMPLETED`.
4. Audit log records final decision.

### 5. Audit and Reporting

1. Admin, Supervisor, or Auditor reviews audit logs.
2. Reports can be filtered and exported.
3. SLA performance is visible on dashboard.

---

## Case Statuses

| Status | Description |
|---|---|
| DRAFT | Case is created but not ready for assignment |
| PENDING_ASSIGNMENT | Case is ready but has no reviewer yet |
| ASSIGNED | Case has been assigned to reviewer |
| IN_REVIEW | Reviewer is actively reviewing the case |
| NEED_MORE_INFORMATION | More information is required |
| REVIEW_SUBMITTED | Reviewer submitted recommendation |
| RETURNED | Supervisor returned case to reviewer |
| ESCALATED | Case requires higher-level attention |
| COMPLETED | Final decision is completed |
| CANCELLED | Case has been cancelled |

---

## Priority and SLA

| Priority | Default SLA |
|---|---|
| LOW | 7 days |
| MEDIUM | 5 days |
| HIGH | 3 days |
| URGENT | 24 hours |

SLA status:

- `ON_TRACK`
- `DUE_SOON`
- `OVERDUE`
- `COMPLETED_ON_TIME`
- `COMPLETED_LATE`

---

## Database Overview

Main entities:

- `users`
- `cases`
- `case_assignments`
- `case_notes`
- `case_documents`
- `review_recommendations`
- `audit_logs`
- `notifications`
- `ai_suggestions` optional

### Main Relationships

- One user can create many cases.
- One reviewer can be assigned to many cases.
- One case can have many notes.
- One case can have many documents.
- One case can have many audit logs.
- One case can have one or more recommendations.
- One user can have many notifications.

---

## API Overview

Base URL:

```text
/api/v1
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Login user |
| GET | `/auth/me` | Get current user |
| POST | `/auth/logout` | Logout user |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | Get users |
| POST | `/users` | Create user |
| PATCH | `/users/:id` | Update user |
| PATCH | `/users/:id/deactivate` | Deactivate user |

### Cases

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cases` | Get case list |
| POST | `/cases` | Create case |
| GET | `/cases/:id` | Get case detail |
| PATCH | `/cases/:id` | Update case |
| PATCH | `/cases/:id/assign` | Assign reviewer |
| PATCH | `/cases/:id/status` | Update case status |
| PATCH | `/cases/:id/priority` | Update case priority |

### Notes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cases/:caseId/notes` | Get case notes |
| POST | `/cases/:caseId/notes` | Add case note |
| PATCH | `/notes/:id` | Update note |

### Recommendations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/cases/:caseId/recommendation` | Submit recommendation |
| PATCH | `/recommendations/:id/supervisor-decision` | Supervisor decision |

### Documents

| Method | Endpoint | Description |
|---|---|---|
| POST | `/cases/:caseId/documents` | Upload dummy document |
| GET | `/cases/:caseId/documents` | Get case documents |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/summary` | Dashboard summary |
| GET | `/dashboard/cases-by-status` | Cases grouped by status |
| GET | `/dashboard/cases-by-priority` | Cases grouped by priority |
| GET | `/dashboard/reviewer-workload` | Reviewer workload |
| GET | `/dashboard/weekly-volume` | Weekly case volume |

### Audit Logs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/audit-logs` | Get audit logs |
| GET | `/audit-logs/export` | Export audit logs |

### Notifications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | Get current user notifications |
| PATCH | `/notifications/:id/read` | Mark notification as read |
| PATCH | `/notifications/read-all` | Mark all notifications as read |

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@medireview.demo` | `Password123!` |
| Supervisor | `supervisor@medireview.demo` | `Password123!` |
| Reviewer 1 | `reviewer1@medireview.demo` | `Password123!` |
| Reviewer 2 | `reviewer2@medireview.demo` | `Password123!` |
| Auditor | `auditor@medireview.demo` | `Password123!` |

---

## Getting Started

### Prerequisites

Install:

- Node.js
- Python
- PostgreSQL
- Git
- pnpm/npm/yarn
- pip/venv

### 1. Clone Repository

```bash
git clone https://github.com/your-username/medireview-hub.git
cd medireview-hub
```

### 2. Setup Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
```

For Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Copy environment file:

```bash
cp .env.example .env
```

Run database migration:

```bash
alembic upgrade head
```

Seed demo data:

```bash
python -m app.seed
```

Start backend server:

```bash
uvicorn app.main:app --reload
```

Backend will run at:

```text
http://localhost:8000
```

Swagger docs:

```text
http://localhost:8000/docs
```

### 3. Setup Frontend

```bash
cd frontend
npm install
```

Copy environment file:

```bash
cp .env.example .env
```

Start frontend:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:5173
```

---

## Environment Variables

### Backend `.env.example`

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/medireview_hub
JWT_SECRET=replace-with-secure-secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
APP_ENV=development
MAX_FILE_SIZE_MB=5
AI_PROVIDER=mock
AI_API_KEY=
```

### Frontend `.env.example`

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=MediReview Hub
```

---

## Testing

### Backend Tests

Run:

```bash
cd backend
pytest
```

Recommended test coverage:

- Login success
- Login failure
- Create case as admin
- Reject create case as reviewer
- Reviewer can view assigned case
- Reviewer cannot view unassigned case
- Valid status transition
- Invalid status transition
- Add note to assigned case
- Audit log creation after case update

### Frontend Tests

Run:

```bash
cd frontend
npm run test
```

Recommended tests:

- Login form validation
- Case list rendering
- Status badge rendering
- Filter component behavior
- Protected route behavior

---

## Security and Privacy Notes

This project follows privacy-aware engineering principles for demo purposes:

- No real PHI or PII
- Anonymized patient code only
- JWT authentication
- Password hashing
- Backend role-based authorization
- Input validation
- File type and size validation
- Audit logs for important actions
- Sensitive data should not be stored in audit logs
- Environment variables for secrets

> This project is **HIPAA-aware**, not HIPAA-certified.

Do not claim this project is production-ready for real healthcare operations without formal compliance, legal, and security review. Because apparently regulators dislike “trust me bro” as a compliance strategy.

---

## AI-Assisted Feature

If implemented, the AI-assisted feature can generate:

- Draft review notes
- Review checklist
- Missing information suggestions
- Case summary

Rules:

- AI output is advisory only.
- Human validation is required.
- AI-generated notes must be clearly labeled.
- Do not send real PHI, PII, or confidential data to AI tools.
- AI usage should create an audit log entry.
- Mock AI mode should be available when no API key is configured.

Example label:

```text
AI-assisted draft. Human validation required.
```

---

## Screenshots

Add screenshots here after UI implementation.

```text
docs/screenshots/dashboard.png
docs/screenshots/case-list.png
docs/screenshots/case-detail.png
docs/screenshots/audit-log.png
```

Suggested screenshot sections:

### Dashboard

![Dashboard Screenshot](docs/screenshots/dashboard.png)

### Case List

![Case List Screenshot](docs/screenshots/case-list.png)

### Case Detail

![Case Detail Screenshot](docs/screenshots/case-detail.png)

### Audit Logs

![Audit Log Screenshot](docs/screenshots/audit-log.png)

---

## Deployment

### Frontend Deployment

Recommended:

- Vercel
- Netlify

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

### Backend Deployment

Recommended:

- Render
- Railway
- Fly.io

Start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Database Hosting

Recommended:

- Supabase PostgreSQL
- Neon
- Railway PostgreSQL

Deployment checklist:

- Configure backend environment variables.
- Configure frontend API base URL.
- Run database migrations.
- Seed demo accounts.
- Verify CORS settings.
- Test login for all roles.
- Verify dashboard data.
- Verify audit logs.

---

## Roadmap

Planned enhancements:

- Real-time notifications using WebSocket
- Email notifications
- Advanced reporting
- S3-compatible file storage
- Dark mode
- CSV bulk import
- Case template management
- Skill-based reviewer assignment
- Multi-tenant organization support
- Advanced AI-assisted summarization
- CI/CD pipeline with automated tests
- Dockerized production setup

---

## Portfolio Highlights

This project demonstrates:

- Full-stack web application development
- React and TypeScript frontend engineering
- REST API design
- Secure backend development
- PostgreSQL relational database modeling
- Authentication and authorization
- Role-based access control
- Audit logging
- Healthcare workflow awareness
- SLA dashboard analytics
- Responsible AI-assisted workflow
- Clean code organization
- Deployment-ready project structure

Suggested CV bullet:

```text
Built MediReview Hub, a secure healthcare case review management system using React, TypeScript, FastAPI, PostgreSQL, JWT authentication, role-based access control, audit logging, SLA tracking, dashboard analytics, and AI-assisted review note generation with human validation workflow.
```

---

## License

This project is released under the MIT License.

---

## Author

Created as a professional portfolio project for full-stack software engineering roles.

Replace this section with your personal information:

```text
Name: Your Name
LinkedIn: https://www.linkedin.com/in/your-profile
GitHub: https://github.com/your-username
Portfolio: https://your-portfolio.com
```
