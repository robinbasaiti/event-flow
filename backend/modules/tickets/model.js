const db = require('../../config/db');

const createTicket = async ({ eventId, attendeeId, ticketCode }) => {
	const result = await db.query(
		`INSERT INTO tickets (event_id, attendee_id, ticket_code)
		 VALUES ($1, $2, $3)
		 RETURNING *`,
		[eventId, attendeeId, ticketCode]
	);

	return result.rows[0];
};

const updateTicketQrCodeData = async (ticketId, qrCodeData) => {
	const result = await db.query(
		`UPDATE tickets
		 SET qr_code_data = $2, updated_at = NOW()
		 WHERE id = $1
		 RETURNING *`,
		[ticketId, qrCodeData]
	);

	return result.rows[0] || null;
};

const getUserTickets = async (userId) => {
	const result = await db.query(
		`SELECT
			t.id,
			t.event_id,
			t.attendee_id,
			t.ticket_code,
			t.qr_code_data,
			t.booking_status,
			t.used_at,
			t.created_at,
			t.updated_at,
			e.title AS event_title,
			e.location AS event_location,
			e.start_datetime AS event_start_datetime,
			e.end_datetime AS event_end_datetime,
			e.status AS event_status
		 FROM tickets t
		 INNER JOIN events e ON e.id = t.event_id
		 WHERE t.attendee_id = $1
		 ORDER BY t.created_at DESC`,
		[userId]
	);

	return result.rows;
};

const getTicketByCode = async (ticketCode) => {
	const result = await db.query('SELECT * FROM tickets WHERE ticket_code = $1 LIMIT 1', [ticketCode]);
	return result.rows[0] || null;
};

module.exports = {
	createTicket,
	updateTicketQrCodeData,
	getUserTickets,
	getTicketByCode,
};
