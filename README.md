# Event Flow - Event & Ticket Management System

A web-based event and ticket management system with QR-based ticket validation. Event Flow was built as an academic project with production-quality code and UI.

## Tech Stack

- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Frontend:** HTML, CSS, vanilla JavaScript
- **Authentication:** JWT (stored in localStorage)
- **QR Tools:** `qrcode` (generation), `html5-qrcode` (scanning)

## Project Structure

```
Event Management/
├── backend/
│   ├── config/db.js          # PostgreSQL connection pool
│   ├── middleware/            # Auth, role, and error middleware
│   ├── utils/auth.js          # JWT helpers and role assertions
│   ├── modules/
│   │   ├── auth/              # Register, login, get profile
│   │   ├── events/            # CRUD for events
│   │   ├── tickets/           # Booking and ticket retrieval
│   │   └── validations/       # QR ticket scanning/validation
│   ├── app.js                 # Express app setup
│   └── server.js              # Server entry point
├── frontend/
│   ├── shared/
│   │   ├── styles.css         # Design system (shared across all pages)
│   │   └── app.js             # Shared JS utilities (auth, API, nav)
│   └── pages/
│       ├── index/             # Landing page
│       ├── login/             # Login
│       ├── register/          # Registration
│       ├── home/              # Browse events + book tickets
│       ├── my-tickets/        # View booked tickets with QR codes
│       ├── scanner/           # QR code scanner for validators
│       └── organizer-dashboard/ # Create and manage events
├── schema.sql                 # PostgreSQL schema
├── seed.sql                   # Sample seed data
└── DEMO_CHECKLIST.md          # Step-by-step demo guide
```

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### 1. Database

```bash
createdb event_management
psql -d event_management -f schema.sql
psql -d event_management -f seed.sql   # optional sample data
```

### 2. Backend

```bash
cd backend
cp .env.example ../.env.example   # already provided
# Edit backend/.env with your database credentials:
#   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/event_management
#   JWT_SECRET=change_this_secret

npm install
npm start        # production
npm run dev      # development (auto-restart on changes)
```

### 3. Frontend

The backend serves the frontend as static files. Once the server is running:

- Landing page: `http://localhost:3000/pages/index/index.html`
- Login: `http://localhost:3000/pages/login/index.html`
- Events: `http://localhost:3000/pages/home/index.html`

### Verify Schema

```bash
cd backend
npm run check-schema
```

## User Roles

| Role | Capabilities |
|------|-------------|
| **Attendee** | Browse events, book tickets, view QR codes |
| **Organizer** | Create and manage events, view own event list |
| **Validator** | Scan QR codes to validate tickets at entry |

## API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/events` | No | List published events |
| GET | `/api/events/my` | Organizer | List organizer's events |
| GET | `/api/events/:id` | No | Get event details |
| POST | `/api/events` | Organizer | Create event |
| PUT | `/api/events/:id` | Organizer | Update event |
| DELETE | `/api/events/:id` | Organizer | Cancel event |
| POST | `/api/tickets/book/:eventId` | Attendee | Book a ticket |
| GET | `/api/tickets/my` | Yes | Get user's tickets |
| POST | `/api/validations/scan` | Validator | Validate ticket QR code |
| GET | `/api/health` | No | Health check |
