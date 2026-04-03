const db = require('../../config/db');

const createUser = async ({ fullName, email, passwordHash, role = 'Attendee', phone = null }) => {
	const query = `
		INSERT INTO users (full_name, email, password_hash, role, phone)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, full_name, email, role, phone, created_at, updated_at
	`;

	const values = [fullName, email, passwordHash, role, phone];
	const { rows } = await db.query(query, values);
	return rows[0];
};

const findUserByEmail = async (email) => {
	const query = `
		SELECT id, full_name, email, password_hash, role, phone, created_at, updated_at
		FROM users
		WHERE email = $1
		LIMIT 1
	`;

	const { rows } = await db.query(query, [email]);
	return rows[0] || null;
};

const findUserById = async (id) => {
	const query = `
		SELECT id, full_name, email, role, phone, created_at, updated_at
		FROM users
		WHERE id = $1
		LIMIT 1
	`;

	const { rows } = await db.query(query, [id]);
	return rows[0] || null;
};

module.exports = {
	createUser,
	findUserByEmail,
	findUserById,
};
