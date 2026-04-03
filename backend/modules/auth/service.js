const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const model = require('./model');
const { getAuthenticatedUser } = require('../../utils/auth');

const createToken = (userId) => {
	return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const registerUser = async ({ fullName, email, password, role, phone }) => {
	const existingUser = await model.findUserByEmail(email);
	if (existingUser) {
		throw new Error('Email already in use');
	}

	const passwordHash = await bcrypt.hash(password, 10);
	const user = await model.createUser({ fullName, email, passwordHash, role, phone });
	const token = createToken(user.id);

	return { user, token };
};

const loginUser = async ({ email, password }) => {
	const user = await model.findUserByEmail(email);
	if (!user) {
		throw new Error('Invalid credentials');
	}

	const passwordMatches = await bcrypt.compare(password, user.password_hash);
	if (!passwordMatches) {
		throw new Error('Invalid credentials');
	}

	const token = createToken(user.id);
	const safeUser = {
		id: user.id,
		full_name: user.full_name,
		email: user.email,
		role: user.role,
		phone: user.phone,
		created_at: user.created_at,
		updated_at: user.updated_at,
	};

	return { user: safeUser, token };
};

const getCurrentUser = async (authHeader) => {
	return getAuthenticatedUser(authHeader);
};

module.exports = {
	registerUser,
	loginUser,
	getCurrentUser,
};
