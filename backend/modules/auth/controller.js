const service = require('./service');

const register = async (req, res) => {
	try {
		const { fullName, email, password, role, phone } = req.body;
		const result = await service.registerUser({ fullName, email, password, role, phone });
		res.status(201).json(result);
	} catch (error) {
		res.status(400).json({ message: error.message });
	}
};

const login = async (req, res) => {
	try {
		const { email, password } = req.body;
		const result = await service.loginUser({ email, password });
		res.json(result);
	} catch (error) {
		res.status(401).json({ message: error.message });
	}
};

const getMe = async (req, res) => {
	try {
		const user = await service.getCurrentUser(req.headers.authorization);
		res.json({ user });
	} catch (error) {
		const statusCode = error.message === 'Unauthorized' ? 401 : 404;
		res.status(statusCode).json({ message: error.message });
	}
};

module.exports = {
	register,
	login,
	getMe,
};
