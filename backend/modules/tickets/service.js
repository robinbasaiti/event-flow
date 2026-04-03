const crypto = require('crypto');
const QRCode = require('qrcode');
const eventModel = require('../events/model');
const model = require('./model');
const db = require('../../config/db');
const { assertRole, createHttpError, getAuthenticatedUser } = require('../../utils/auth');

const getEventTicketCount = async (eventId) => {
	const result = await db.query('SELECT COUNT(*)::int AS count FROM tickets WHERE event_id = $1', [eventId]);
	return result.rows[0].count;
};

const getUserEventTicket = async (eventId, userId) => {
	const result = await db.query(
		'SELECT * FROM tickets WHERE event_id = $1 AND attendee_id = $2 LIMIT 1',
		[eventId, userId]
	);

	return result.rows[0] || null;
};

const bookTicket = async (authHeader, eventId) => {
	const user = assertRole(await getAuthenticatedUser(authHeader), ['Attendee']);

	const event = await eventModel.getEventById(eventId);
	if (!event) {
		throw createHttpError(404, 'Event not found');
	}

	if (event.status === 'cancelled') {
		throw createHttpError(400, 'Event is cancelled');
	}

	if (event.status !== 'published') {
		throw createHttpError(400, 'Event is not open for booking');
	}

	const existingTicket = await getUserEventTicket(eventId, user.id);
	if (existingTicket) {
		throw createHttpError(400, 'Ticket already exists for this event');
	}

	const ticketCount = await getEventTicketCount(eventId);
	if (ticketCount >= event.capacity) {
		throw createHttpError(400, 'Event is full');
	}

	let ticketCode = crypto.randomUUID();
	let createdTicket = null;

	for (let attempt = 0; attempt < 3; attempt += 1) {
		try {
			createdTicket = await model.createTicket({
				eventId,
				attendeeId: user.id,
				ticketCode,
			});

			const qrCodeData = await QRCode.toDataURL(ticketCode);
			createdTicket = await model.updateTicketQrCodeData(createdTicket.id, qrCodeData);
			break;
		} catch (error) {
			if (error.code === '23505' && error.constraint === 'tickets_ticket_code_key') {
				ticketCode = crypto.randomUUID();
				continue;
			}

			throw error;
		}
	}

	if (!createdTicket) {
		throw createHttpError(500, 'Unable to create ticket');
	}

	return createdTicket;
};

const getMyTickets = async (authHeader) => {
	const user = await getAuthenticatedUser(authHeader);
	return model.getUserTickets(user.id);
};

module.exports = {
	bookTicket,
	getMyTickets,
};
