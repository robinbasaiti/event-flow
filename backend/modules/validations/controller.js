const service = require('./service');

const validateTicket = async (req, res) => {
	try {
		const result = await service.validateTicketByCode(req.headers.authorization, req.body.ticket_code);
		res.json(result);
	} catch (error) {
		res.status(error.statusCode || 400).json({ message: error.message });
	}
};

module.exports = {
	validateTicket,
};
