const service = require('./service');

const createEvent = async (req, res) => {
	try {
		const event = await service.createEvent(req.headers.authorization, req.body);
		res.status(201).json({ event });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

const getMyEvents = async (req, res) => {
	try {
		const events = await service.getMyEvents(req.headers.authorization);
		res.json({ events });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

const getEvents = async (req, res) => {
	try {
		const events = await service.getEvents();
		res.json({ events });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

const getEvent = async (req, res) => {
	try {
		const event = await service.getEvent(req.params.id);
		res.json({ event });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

const updateEvent = async (req, res) => {
	try {
		const event = await service.updateEvent(req.headers.authorization, req.params.id, req.body);
		res.json({ event });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

const cancelEvent = async (req, res) => {
	try {
		const event = await service.cancelEvent(req.headers.authorization, req.params.id);
		res.json({ event });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

module.exports = {
	createEvent,
	getMyEvents,
	getEvents,
	getEvent,
	updateEvent,
	cancelEvent,
};
