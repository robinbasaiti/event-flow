-- Seed data for Event Management
-- No backend code included.

BEGIN;

INSERT INTO users (id, full_name, email, password_hash, role, phone, created_at, updated_at)
VALUES
    (
        '11111111-1111-1111-1111-111111111111',
        'Amina Okafor',
        'amina.okafor@example.com',
        '$2b$12$eXampleHashOrganizer0000000000000000000000000000000000',
        'Organizer',
        '+1-202-555-0148',
        '2026-03-15 09:00:00+00',
        '2026-03-15 09:00:00+00'
    ),
    (
        '22222222-2222-2222-2222-222222222222',
        'Daniel Mensah',
        'daniel.mensah@example.com',
        '$2b$12$eXampleHashAttendee00000000000000000000000000000000000',
        'Attendee',
        '+1-202-555-0183',
        '2026-03-16 11:30:00+00',
        '2026-03-16 11:30:00+00'
    );

INSERT INTO events (
    id,
    organizer_id,
    title,
    description,
    location,
    start_datetime,
    end_datetime,
    capacity,
    price,
    status,
    created_at,
    updated_at
)
VALUES
    (
        '33333333-3333-3333-3333-333333333333',
        '11111111-1111-1111-1111-111111111111',
        'Spring Tech Meetup 2026',
        'An evening meetup for local developers, founders, and product teams.',
        'Kigali Convention Center, Kigali, Rwanda',
        '2026-05-10 17:00:00+00',
        '2026-05-10 20:30:00+00',
        200,
        25.00,
        'published',
        '2026-03-20 08:00:00+00',
        '2026-03-20 08:00:00+00'
    ),
    (
        '44444444-4444-4444-4444-444444444444',
        '11111111-1111-1111-1111-111111111111',
        'Community Startup Workshop',
        'A hands-on workshop covering early-stage validation, pitching, and growth basics.',
        'Innovation Hub, Nairobi, Kenya',
        '2026-06-02 09:00:00+00',
        '2026-06-02 13:00:00+00',
        80,
        0.00,
        'published',
        '2026-03-22 10:15:00+00',
        '2026-03-22 10:15:00+00'
    );

INSERT INTO tickets (
    id,
    event_id,
    attendee_id,
    ticket_code,
    qr_code_data,
    booking_status,
    used_at,
    created_at,
    updated_at
)
VALUES
    (
        '55555555-5555-5555-5555-555555555555',
        '33333333-3333-3333-3333-333333333333',
        '22222222-2222-2222-2222-222222222222',
        'TCK-2026-0001-SPRING',
        '{"ticket_code":"TCK-2026-0001-SPRING","event_id":"33333333-3333-3333-3333-333333333333","attendee_id":"22222222-2222-2222-2222-222222222222"}',
        'used',
        '2026-05-10 17:42:00+00',
        '2026-03-25 12:00:00+00',
        '2026-05-10 17:42:00+00'
    );

INSERT INTO payments (
    id,
    ticket_id,
    user_id,
    amount,
    currency,
    payment_method,
    payment_status,
    transaction_ref,
    paid_at,
    created_at,
    updated_at
)
VALUES
    (
        '66666666-6666-6666-6666-666666666666',
        '55555555-5555-5555-5555-555555555555',
        '22222222-2222-2222-2222-222222222222',
        25.00,
        'USD',
        'mobile_money',
        'successful',
        'TXN-20260509-8A4C2F',
        '2026-05-09 15:18:00+00',
        '2026-05-09 15:18:00+00',
        '2026-05-09 15:18:00+00'
    );

INSERT INTO validations (
    id,
    ticket_id,
    validator_id,
    scan_result,
    scanned_at,
    notes,
    created_at
)
VALUES
    (
        '77777777-7777-7777-7777-777777777777',
        '55555555-5555-5555-5555-555555555555',
        '11111111-1111-1111-1111-111111111111',
        'valid',
        '2026-05-10 17:42:00+00',
        'Ticket scanned at the entrance and marked as used.',
        '2026-05-10 17:42:05+00'
    );

COMMIT;
