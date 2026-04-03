const db = require('../../config/db');

const VALIDATION_TICKET_SELECT = `
	SELECT
		t.id,
		t.event_id,
		t.attendee_id,
		t.ticket_code,
		t.qr_code_data,
		t.booking_status,
		t.used_at,
		t.created_at,
		t.updated_at,
		u.full_name AS attendee_full_name,
		u.email AS attendee_email,
		e.title AS event_title,
		e.location AS event_location,
		e.start_datetime AS event_start_datetime,
		e.end_datetime AS event_end_datetime,
		e.status AS event_status
	FROM tickets t
	LEFT JOIN users u ON u.id = t.attendee_id
	LEFT JOIN events e ON e.id = t.event_id
`;

const findTicketByCode = async (ticketCode, dbClient = db) => {
	const result = await dbClient.query(
		`${VALIDATION_TICKET_SELECT}
		 WHERE t.ticket_code = $1
		 LIMIT 1`,
		[ticketCode]
	);
	return result.rows[0] || null;
};

const markTicketUsed = async (ticketId, dbClient = db) => {
	const result = await dbClient.query(
		`UPDATE tickets
		 SET booking_status = 'used', used_at = NOW(), updated_at = NOW()
		 WHERE id = $1
		 RETURNING *`,
		[ticketId]
	);

	return result.rows[0] || null;
};

const getTicketValidationDetailsById = async (ticketId, dbClient = db) => {
	const result = await dbClient.query(
		`${VALIDATION_TICKET_SELECT}
		 WHERE t.id = $1
		 LIMIT 1`,
		[ticketId]
	);

	return result.rows[0] || null;
};

const createValidationRecord = async ({ ticketId, validatorId, scanResult, scannedAt, notes = null }, dbClient = db) => {
	const result = await dbClient.query(
		`INSERT INTO validations (
			ticket_id,
			validator_id,
			scan_result,
			scanned_at,
			notes
		) VALUES ($1, $2, $3, $4, $5)
		RETURNING *`,
		[ticketId, validatorId, scanResult, scannedAt, notes]
	);

	return result.rows[0];
};

module.exports = {
	findTicketByCode,
	markTicketUsed,
	getTicketValidationDetailsById,
	createValidationRecord,
};
