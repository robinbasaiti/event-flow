const jwt = require('jsonwebtoken');
const authModel = require('../modules/auth/model');

const createHttpError = (statusCode, message) => {
	const error = new Error(message);
	error.statusCode = statusCode;
	return error;
};

const extractBearerToken = (authHeader) => {
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		throw createHttpError(401, 'Unauthorized');
	}

	return authHeader.split(' ')[1].trim();
};

const verifyToken = (token) => {
	try {
		return jwt.verify(token, process.env.JWT_SECRET);
	} catch (error) {
		throw createHttpError(401, 'Unauthorized');
	}
};

const getAuthenticatedUser = async (authHeader) => {
	const token = extractBearerToken(authHeader);
	const decoded = verifyToken(token);
	const user = await authModel.findUserById(decoded.id);

	if (!user) {
		throw createHttpError(401, 'Unauthorized');
	}

	return user;
};

const assertRole = (user, allowedRoles) => {
	if (!allowedRoles.includes(user.role)) {
		throw createHttpError(403, 'Forbidden');
	}

	return user;
};

module.exports = {
	createHttpError,
	getAuthenticatedUser,
	assertRole,
};
