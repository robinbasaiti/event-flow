const jwt = require('jsonwebtoken');
const authModel = require('../modules/auth/model');

const protect = async (req, res, next) => {
	const header = req.headers.authorization;
	if (!header || !header.startsWith('Bearer ')) {
		return res.status(401).json({ message: 'Unauthorized' });
	}

	const token = header.split(' ')[1].trim();

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		const user = await authModel.findUserById(decoded.id);

		if (!user) {
			return res.status(401).json({ message: 'Unauthorized' });
		}

		req.user = user;
		next();
	} catch {
		return res.status(401).json({ message: 'Unauthorized' });
	}
};

module.exports = { protect };
