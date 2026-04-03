const service = require('./service');

const bookTicket = async (req, res) => {
	try {
		const ticket = await service.bookTicket(req.headers.authorization, req.params.eventId);
		res.status(201).json({ ticket });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

const getMyTickets = async (req, res) => {
	try {
		const tickets = await service.getMyTickets(req.headers.authorization);
		res.json({ tickets });
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

module.exports = {
	bookTicket,
	getMyTickets,
};
