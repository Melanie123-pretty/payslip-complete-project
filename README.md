# Payslip Management System for SMEs
### BTech Final Year Project — Design & Implementation

A complete web-based payslip management system built with **Node.js + Express + EJS + PDFKit**, using an embedded JSON datastore that requires **zero database installation**. Every functional requirement from the SRS and every module from the Design Document is implemented.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment config (edit values as needed)
cp .env.example .env

# 3. Seed the database with demo data
npm run seed

# 4. Start the server
npm start
# → http://localhost:3000
```

### Demo Login Credentials (after seeding)

| Role          | Username  | Password      |
|---------------|-----------|---------------|
| Administrator | `admin`   | `admin123`    |
| Employee      | `emp-001` | `employee123` |
| Employee      | `emp-002` | `employee123` |
| Employee      | `emp-003` | `employee123` |

> Default passwords for new employees added by the admin are always `employee123`.

---

## SRS ↔ Implementation Mapping

| SRS Requirement | Implementation |
|---|---|
| **FR1** User Authentication | `routes/auth.js` + `middleware/auth.js` — session-based login, bcrypt passwords, role-based access control |
| **FR2** Employee Management | `routes/admin.js` → `/admin/employees` — add, edit, delete, search |
| **FR3** Payroll Management | `utils/payroll.js` — `computePayroll()` calculates basic salary, housing/transport allowances, income tax, pension, insurance, net pay |
| **FR4** Payslip Generation | `utils/payslipPdf.js` — PDFKit renders a formatted A4 payslip saved to `data/payslips/` |
| **FR5** Employee Portal | `routes/employee.js` — login, dashboard with latest stub card, payslip history, PDF download, profile update |
| **FR6** Reporting | `routes/admin.js` → `/admin/reports` — monthly payroll report, department salary summary |
| **FR7** Notification System | Notifications stored in DB and shown on employee dashboard when a payslip is generated |

---

## Design Document ↔ Implementation Mapping

| DD Module | Files |
|---|---|
| Module 1 — Authentication | `routes/auth.js`, `middleware/auth.js` |
| Module 2 — Employee Management | `routes/admin.js` (employees section), `views/admin/employees.ejs`, `views/admin/employee_form.ejs` |
| Module 3 — Payroll Processing | `routes/admin.js` (payroll section), `utils/payroll.js`, `views/admin/payroll.ejs` |
| Module 4 — Payslip Generation | `utils/payslipPdf.js`, payroll route `generate-payslip` action |
| Module 5 — Employee Portal | `routes/employee.js`, `views/employee/` |
| Module 6 — Reporting | `routes/admin.js` (reports section), `views/admin/reports.ejs` |

**Three-Tier Architecture (DD section 1):**
- **Presentation Layer** → `views/` (EJS templates, CSS)
- **Business Logic Layer** → `routes/`, `utils/`
- **Data Layer** → `db/store.js` + `data/db.json`

---

## Project Structure

```
payslip-app/
├── server.js               # Express entry point
├── package.json
├── .env.example
│
├── db/
│   ├── store.js            # Embedded JSON datastore (tables: users, employees, payroll, payslips, notifications)
│   └── init.js             # Seed script (npm run seed)
│
├── middleware/
│   └── auth.js             # requireAuth, requireRole middleware
│
├── routes/
│   ├── auth.js             # GET/POST /login, POST /logout
│   ├── admin.js            # /admin/* — dashboard, employees, payroll, reports
│   └── employee.js         # /employee/* — dashboard, payslips, profile
│
├── utils/
│   ├── payroll.js          # computePayroll() — salary calculations
│   └── payslipPdf.js       # generatePayslipPdf() — PDFKit renderer
│
├── views/
│   ├── login.ejs
│   ├── error.ejs
│   ├── partials/
│   │   ├── head.ejs
│   │   ├── admin_nav.ejs
│   │   └── employee_nav.ejs
│   ├── admin/
│   │   ├── dashboard.ejs
│   │   ├── employees.ejs
│   │   ├── employee_form.ejs
│   │   ├── payroll.ejs
│   │   └── reports.ejs
│   └── employee/
│       ├── dashboard.ejs
│       ├── payslips.ejs
│       └── profile.ejs
│
├── public/
│   └── css/
│       └── style.css       # Design system — ink navy + banknote green palette
│
└── data/
    ├── db.json             # Auto-created on first run / npm run seed
    └── payslips/           # Generated PDF files stored here
```

---

## Payroll Calculation Rates (`utils/payroll.js`)

| Component | Rate / Value |
|---|---|
| Housing Allowance | 15% of Basic Salary |
| Transport Allowance | 5% of Basic Salary |
| Income Tax (PAYE) | 10% of Basic Salary |
| Pension Contribution | 4.2% of Basic Salary |
| Health Insurance | XAF 5,000 flat |

These rates are defined in `RATES` constants at the top of `utils/payroll.js` and can be changed to match any SME's actual policy.

---

## Moving to MySQL (Production)

This project uses a JSON datastore so it runs without any DB installation. To switch to MySQL for production, replace `db/store.js` with a MySQL connection pool using `mysql2` and keep all `store.insert/findById/all/update/remove` method signatures identical — none of the route or utility code changes.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 4 |
| Template Engine | EJS |
| PDF Generation | PDFKit |
| Password Hashing | bcryptjs |
| Session Management | express-session |
| Data Storage | JSON file (swap-able for MySQL) |
| Fonts | Inter + IBM Plex Mono (Google Fonts) |
| CSS | Custom design system (no Bootstrap dependency) |

---

## Security Features (Non-Functional Requirements)

- Passwords hashed with **bcryptjs** (10 salt rounds) — never stored in plain text
- **Session-based authentication** with 8-hour expiry
- **Role-based access control** — employees cannot access admin routes and vice versa
- Employees can only download **their own** payslip PDFs (ownership check)
- `SESSION_SECRET` configurable via `.env`

---

*Design & Implementation of a Payslip Management System for SMEs — BTech Final Year Project*
