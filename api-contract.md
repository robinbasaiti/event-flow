# API Contract

## Auth

### 1. Register User
- Method: POST
- Route: /api/auth/register
- Who can access it: Guest
- Short purpose: Create a new user account (Attendee, Organizer, or Validator).

### 2. Login
- Method: POST
- Route: /api/auth/login
- Who can access it: Guest
- Short purpose: Authenticate user and return access token/session.

### 3. Get Current Profile
- Method: GET
- Route: /api/auth/me
- Who can access it: Attendee, Organizer, Validator
- Short purpose: Fetch authenticated user profile details.

### 4. Logout
- Method: POST
- Route: /api/auth/logout
- Who can access it: Attendee, Organizer, Validator
- Short purpose: Invalidate current session/token.

## Events

### 1. Create Event
- Method: POST
- Route: /api/events
- Who can access it: Organizer
- Short purpose: Create a new event listing.

### 2. List Published Events
- Method: GET
- Route: /api/events
- Who can access it: Guest, Attendee, Organizer, Validator
- Short purpose: Retrieve all browseable published events.

### 3. Get Event Details
- Method: GET
- Route: /api/events/:eventId
- Who can access it: Guest, Attendee, Organizer, Validator
- Short purpose: Retrieve detailed information for one event.

### 4. Update Event
- Method: PUT
- Route: /api/events/:eventId
- Who can access it: Organizer (owner)
- Short purpose: Edit event details before or during publication.

### 5. Cancel/Delete Event
- Method: DELETE
- Route: /api/events/:eventId
- Who can access it: Organizer (owner)
- Short purpose: Cancel or remove an event from active listing.

## Tickets

### 1. Book Ticket
- Method: POST
- Route: /api/tickets
- Who can access it: Attendee
- Short purpose: Book one ticket for an event (one per attendee per event).

### 2. Get My Tickets
- Method: GET
- Route: /api/tickets/my
- Who can access it: Attendee
- Short purpose: Retrieve tickets booked by the logged-in attendee.

### 3. Get Ticket Details
- Method: GET
- Route: /api/tickets/:ticketId
- Who can access it: Attendee (owner), Organizer (event owner), Validator
- Short purpose: Fetch ticket details including QR and status.

### 4. Cancel Ticket
- Method: PATCH
- Route: /api/tickets/:ticketId/cancel
- Who can access it: Attendee (owner), Organizer (event owner)
- Short purpose: Mark a booked ticket as cancelled based on policy.

## Payments

### 1. Initialize Payment
- Method: POST
- Route: /api/payments
- Who can access it: Attendee
- Short purpose: Start payment process for a booked ticket.

### 2. Verify Payment
- Method: POST
- Route: /api/payments/verify
- Who can access it: Attendee, Organizer
- Short purpose: Confirm gateway transaction and update payment status.

### 3. Get My Payment History
- Method: GET
- Route: /api/payments/my
- Who can access it: Attendee
- Short purpose: Retrieve attendee payment records.

### 4. Refund Payment
- Method: POST
- Route: /api/payments/:paymentId/refund
- Who can access it: Organizer
- Short purpose: Trigger or record a refund for a specific payment.

## Validations

### 1. Scan/Validate Ticket
- Method: POST
- Route: /api/validations/scan
- Who can access it: Validator
- Short purpose: Validate QR ticket at entry and return scan result.

### 2. Get Validation History by Event
- Method: GET
- Route: /api/validations/events/:eventId
- Who can access it: Organizer (owner), Validator
- Short purpose: Retrieve validation logs for an event.

### 3. Get Validation Details
- Method: GET
- Route: /api/validations/:validationId
- Who can access it: Organizer (owner), Validator
- Short purpose: Fetch one validation record with scan metadata.
