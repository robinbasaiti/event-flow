# Database Schema

## 1. users

### Columns
- id
- full_name
- email
- password_hash
- role
- phone
- created_at
- updated_at

### Primary Key
- id

### Foreign Keys
- None

### Important Constraints
- email must be unique and not null
- role must be one of: Guest, Attendee, Organizer, Validator
- password_hash must be not null for registered accounts
- created_at and updated_at must be not null

## 2. events

### Columns
- id
- organizer_id
- title
- description
- location
- start_datetime
- end_datetime
- capacity
- price
- status
- created_at
- updated_at

### Primary Key
- id

### Foreign Keys
- organizer_id references users.id

### Important Constraints
- organizer_id must reference a user with Organizer role
- title must be not null
- start_datetime must be earlier than end_datetime
- capacity must be greater than 0
- price must be greater than or equal to 0
- status must be one of: draft, published, cancelled, completed

## 3. tickets

### Columns
- id
- event_id
- attendee_id
- ticket_code
- qr_code_data
- booking_status
- used_at
- created_at
- updated_at

### Primary Key
- id

### Foreign Keys
- event_id references events.id
- attendee_id references users.id

### Important Constraints
- attendee_id must reference a user with Attendee role
- one attendee can book only one ticket per event (unique constraint on event_id + attendee_id)
- ticket_code must be unique and not null
- booking_status must be one of: reserved, confirmed, cancelled, used
- used_at can be set only when booking_status is used

## 4. payments

### Columns
- id
- ticket_id
- user_id
- amount
- currency
- payment_method
- payment_status
- transaction_ref
- paid_at
- created_at
- updated_at

### Primary Key
- id

### Foreign Keys
- ticket_id references tickets.id
- user_id references users.id

### Important Constraints
- ticket_id should be unique for successful payments (one completed payment per ticket)
- amount must be greater than or equal to 0
- currency must be a valid supported currency code
- payment_status must be one of: pending, successful, failed, refunded
- transaction_ref must be unique when present

## 5. validations

### Columns
- id
- ticket_id
- validator_id
- scan_result
- scanned_at
- notes
- created_at

### Primary Key
- id

### Foreign Keys
- ticket_id references tickets.id
- validator_id references users.id

### Important Constraints
- validator_id must reference a user with Validator role
- scan_result must be one of: valid, invalid, already_used
- a ticket can be marked used only once
- scanned_at must be not null
- if scan_result is valid, related ticket booking_status should transition to used
