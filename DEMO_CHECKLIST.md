# Event Flow Demo Checklist

Step-by-step guide for demonstrating the full end-to-end flow.

## Prerequisites

1. PostgreSQL running with `event_management` database created
2. `schema.sql` applied to the database
3. Backend running: `cd backend && npm start`
4. Open browser to `http://localhost:3000/pages/index/index.html`

## Demo Flow

### 1. Register an Organizer
1. From the landing page, click **Create Account**
2. Fill in name, email, password
3. Select role: **Organizer**
4. Click **Create Account**
5. You are redirected to the Organizer Dashboard

### 2. Create an Event
1. On the Dashboard, scroll to **Create New Event**
2. Fill in event details (title, description, location, dates, capacity, price)
3. Click **Create Event**
4. The event appears in the **My Events** list above

### 3. Register an Attendee
1. Click **Log out** in the navigation bar
2. Go to **Create Account** and register as **Attendee**
3. You are redirected to the Events page

### 4. Book a Ticket
1. On the Events page, find the event you just created
2. Click **Book Ticket**
3. A booking confirmation with QR code appears

### 5. View Tickets
1. Click **My Tickets** in the navigation bar
2. Your booked ticket is displayed with its QR code

### 6. Register a Validator
1. Click **Log out**
2. Register a new account with role: **Validator**
3. You are redirected to the Scanner page

### 7. Validate Ticket (First Scan)
1. Click **Start Scanner**
2. Point camera at the QR code from step 5
3. Result shows: **Valid ticket** (green)

### 8. Validate Ticket (Second Scan)
1. Scanner restarts automatically
2. Scan the same QR code again
3. Result shows: **Ticket has already been used** (yellow/warning)

## Page URLs

| Page | URL |
|------|-----|
| Landing | `/pages/index/index.html` |
| Login | `/pages/login/index.html` |
| Register | `/pages/register/index.html` |
| Events | `/pages/home/index.html` |
| My Tickets | `/pages/my-tickets/index.html` |
| Scanner | `/pages/scanner/index.html` |
| Dashboard | `/pages/organizer-dashboard/index.html` |

## Backend

- Start: `cd backend && npm start`
- Dev mode: `cd backend && npm run dev`
- Health check: `GET http://localhost:3000/api/health`
