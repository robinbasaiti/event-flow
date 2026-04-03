const model = require('./model');
const db = require('../../config/db');
const { assertRole, createHttpError, getAuthenticatedUser } = require('../../utils/auth');

// Run a callback inside a database transaction
const withTransaction = async (fn) => {
	const client = await db.connect();
	try {
		await client.query('BEGIN');
		const result = await fn(client);
		await client.query('COMMIT');
		return result;
	} catch (error) {
		await client.query('ROLLBACK');
		throw error;
	} finally {
		client.release();
	}
};

const buildValidationResponse = ({ status, message, validation, ticket = null, ticketCode = null }) => ({
	status,
	message,
	ticket_code: ticket?.ticket_code || ticketCode || null,
	scanned_at: validation?.scanned_at || null,
	attendee_name: ticket?.attendee_full_name || null,
	event_title: ticket?.event_title || null,
	validation,
	ticket,
});

const validateTicketByCode = async (authHeader, ticketCode) => {
	const validator = assertRole(await getAuthenticatedUser(authHeader), ['Validator']);
	const normalizedTicketCode = typeof ticketCode === 'string' ? ticketCode.trim() : '';

	if (!normalizedTicketCode) {
		throw createHttpError(400, 'ticket_code is required');
	}

	const ticket = await model.findTicketByCode(normalizedTicketCode);

	if (!ticket) {
		return withTransaction(async (client) => {
			const validation = await model.createValidationRecord({
				ticketId: null,
				validatorId: validator.id,
				scanResult: 'invalid',
				scannedAt: new Date().toISOString(),
			}, client);

			return buildValidationResponse({
				status: 'invalid',
				message: 'Invalid ticket code',
				validation,
				ticketCode: normalizedTicketCode,
			});
		});
	}

	if (ticket.booking_status === 'used') {
		return withTransaction(async (client) => {
			const validation = await model.createValidationRecord({
				ticketId: ticket.id,
				validatorId: validator.id,
				scanResult: 'already_used',
				scannedAt: new Date().toISOString(),
			}, client);

			return buildValidationResponse({
				status: 'already_used',
				message: 'Ticket has already been used',
				validation,
				ticket,
			});
		});
	}

	return withTransaction(async (client) => {
		await model.markTicketUsed(ticket.id, client);
		const usedTicket = await model.getTicketValidationDetailsById(ticket.id, client);
		const validation = await model.createValidationRecord({
			ticketId: ticket.id,
			validatorId: validator.id,
			scanResult: 'valid',
			scannedAt: new Date().toISOString(),
		}, client);

		return buildValidationResponse({
			status: 'valid',
			message: 'Ticket is valid',
			validation,
			ticket: usedTicket,
		});
	});
};

module.exports = { validateTicketByCode };
