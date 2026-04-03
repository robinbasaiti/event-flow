const model = require('./model');
const { assertRole, createHttpError, getAuthenticatedUser } = require('../../utils/auth');

const ALLOWED_EVENT_STATUSES = new Set(['draft', 'published', 'cancelled', 'completed']);

const normalizeEventPayload = (eventData = {}, defaultStatus) => {
	return {
		title: typeof eventData.title === 'string' ? eventData.title.trim() : eventData.title,
		description: typeof eventData.description === 'string' ? eventData.description.trim() : eventData.description,
		location: typeof eventData.location === 'string' ? eventData.location.trim() : eventData.location,
		startDatetime: eventData.startDatetime ?? eventData.start_datetime,
		endDatetime: eventData.endDatetime ?? eventData.end_datetime,
		capacity: eventData.capacity,
		price: eventData.price,
		status: eventData.status ?? defaultStatus,
	};
};

const parseIsoDate = (value, fieldName) => {
	if (value === undefined) {
		return undefined;
	}

	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		throw createHttpError(400, `${fieldName} must be a valid date`);
	}

	return date.toISOString();
};

const parseCapacity = (value) => {
	if (value === undefined) {
		return undefined;
	}

	const capacity = Number(value);
	if (!Number.isInteger(capacity) || capacity < 1) {
		throw createHttpError(400, 'capacity must be a positive integer');
	}

	return capacity;
};

const parsePrice = (value) => {
	if (value === undefined) {
		return undefined;
	}

	const price = Number(value);
	if (Number.isNaN(price) || price < 0) {
		throw createHttpError(400, 'price must be a non-negative number');
	}

	return price;
};

const validateStatus = (status) => {
	if (status === undefined) {
		return undefined;
	}

	if (!ALLOWED_EVENT_STATUSES.has(status)) {
		throw createHttpError(400, 'status must be one of: draft, published, cancelled, completed');
	}

	return status;
};

const validateEventPayload = (eventData, options = {}) => {
	const { requireAllFields = false, existingEvent = null } = options;
	const normalized = normalizeEventPayload(eventData, requireAllFields ? 'published' : undefined);
	const requiredFields = ['title', 'startDatetime', 'endDatetime', 'capacity'];

	if (requireAllFields) {
		for (const field of requiredFields) {
			if (normalized[field] === undefined || normalized[field] === null || normalized[field] === '') {
				throw createHttpError(400, `${field} is required`);
			}
		}
	}

	if (normalized.title !== undefined && normalized.title === '') {
		throw createHttpError(400, 'title is required');
	}

	const startDatetime = parseIsoDate(normalized.startDatetime, 'start_datetime');
	const endDatetime = parseIsoDate(normalized.endDatetime, 'end_datetime');
	const effectiveStart = startDatetime ?? existingEvent?.start_datetime;
	const effectiveEnd = endDatetime ?? existingEvent?.end_datetime;

	if (effectiveStart && effectiveEnd) {
		const startTime = new Date(effectiveStart).getTime();
		const endTime = new Date(effectiveEnd).getTime();

		if (startTime >= endTime) {
			throw createHttpError(400, 'start_datetime must be before end_datetime');
		}
	}

	return {
		title: normalized.title,
		description: normalized.description,
		location: normalized.location,
		startDatetime,
		endDatetime,
		capacity: parseCapacity(normalized.capacity),
		price: parsePrice(normalized.price),
		status: validateStatus(normalized.status),
	};
};

const assertOrganizerAccess = async (authHeader) => {
	const user = await getAuthenticatedUser(authHeader);
	return assertRole(user, ['Organizer']);
};

const createEvent = async (authHeader, eventData) => {
	const user = await assertOrganizerAccess(authHeader);
	const payload = validateEventPayload(eventData, { requireAllFields: true });
	return model.createEvent({ organizerId: user.id, ...payload });
};

const getEvents = async () => {
	return model.getPublishedEvents();
};

const getMyEvents = async (authHeader) => {
	const user = await assertOrganizerAccess(authHeader);
	return model.getOrganizerDashboardEvents(user.id);
};

const getEvent = async (id) => {
	const event = await model.getEventById(id);

	if (!event) {
		throw createHttpError(404, 'Event not found');
	}

	return event;
};

const updateEvent = async (authHeader, id, updates) => {
	const user = await assertOrganizerAccess(authHeader);
	const event = await getEvent(id);

	if (event.organizer_id !== user.id) {
		throw createHttpError(403, 'Forbidden');
	}

	if (event.status === 'cancelled') {
		throw createHttpError(400, 'Cancelled events cannot be updated');
	}

	const normalizedUpdates = validateEventPayload(updates, { existingEvent: event });
	const allowedUpdates = {
		title: normalizedUpdates.title,
		description: normalizedUpdates.description,
		location: normalizedUpdates.location,
		start_datetime: normalizedUpdates.startDatetime,
		end_datetime: normalizedUpdates.endDatetime,
		capacity: normalizedUpdates.capacity,
		price: normalizedUpdates.price,
		status: normalizedUpdates.status,
	};

	return model.updateEvent(id, allowedUpdates);
};

const cancelEvent = async (authHeader, id) => {
	const user = await assertOrganizerAccess(authHeader);
	const event = await getEvent(id);

	if (event.organizer_id !== user.id) {
		throw createHttpError(403, 'Forbidden');
	}

	return model.cancelEvent(id);
};

module.exports = {
	createEvent,
	getEvents,
	getMyEvents,
	getEvent,
	updateEvent,
	cancelEvent,
};
