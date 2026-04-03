const db = require('../../config/db');

const createEvent = async ({ organizerId, title, description, location, startDatetime, endDatetime, capacity, price, status = 'published' }) => {
	const result = await db.query(
		`INSERT INTO events (
			organizer_id,
			title,
			description,
			location,
			start_datetime,
			end_datetime,
			capacity,
			price,
			status
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING *`,
		[organizerId, title, description || null, location || null, startDatetime, endDatetime, capacity, price ?? 0, status]
	);

	return result.rows[0];
};

const getPublishedEvents = async () => {
	const result = await db.query(
		`SELECT *
		 FROM events
		 WHERE status = 'published'
		 ORDER BY start_datetime ASC, created_at DESC`
	);
	return result.rows;
};

const getOrganizerDashboardEvents = async (organizerId) => {
	const result = await db.query(
		`WITH organizer_events AS (
			SELECT
				e.id,
				e.title,
				e.location,
				e.start_datetime,
				e.end_datetime,
				e.status,
				e.capacity,
				e.price,
				e.created_at,
				(COUNT(t.id) FILTER (WHERE t.id IS NOT NULL AND t.booking_status <> 'cancelled'))::int AS total_tickets_booked,
				COALESCE(
					json_agg(
						json_build_object(
							'full_name', u.full_name,
							'email', u.email,
							'ticket_code', t.ticket_code,
							'booking_status', t.booking_status
						)
						ORDER BY t.created_at DESC, u.full_name ASC
					) FILTER (WHERE t.id IS NOT NULL),
					'[]'::json
				) AS attendees
			FROM events e
			LEFT JOIN tickets t ON t.event_id = e.id
			LEFT JOIN users u ON u.id = t.attendee_id
			WHERE e.organizer_id = $1
			GROUP BY
				e.id,
				e.title,
				e.location,
				e.start_datetime,
				e.end_datetime,
				e.status,
				e.capacity,
				e.price,
				e.created_at
		)
		SELECT
			id,
			title,
			location,
			start_datetime,
			end_datetime,
			status,
			capacity,
			price,
			json_build_object(
				'total_tickets_booked', total_tickets_booked,
				'remaining_capacity', GREATEST(capacity - total_tickets_booked, 0)
			) AS stats,
			attendees
		FROM organizer_events
		ORDER BY start_datetime ASC, created_at DESC`,
		[organizerId]
	);

	return result.rows;
};

const getEventById = async (id) => {
	const result = await db.query('SELECT * FROM events WHERE id = $1', [id]);
	return result.rows[0] || null;
};

const updateEvent = async (id, updates) => {
	const fields = [];
	const values = [];
	let index = 1;

	for (const [key, value] of Object.entries(updates)) {
		if (value === undefined) {
			continue;
		}

		fields.push(`${key} = $${index}`);
		values.push(value);
		index += 1;
	}

	fields.push('updated_at = NOW()');
	values.push(id);

	const result = await db.query(
		`UPDATE events SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`,
		values
	);

	return result.rows[0] || null;
};

const cancelEvent = async (id) => {
	const result = await db.query(
		`UPDATE events
		 SET status = 'cancelled', updated_at = NOW()
		 WHERE id = $1
		 RETURNING *`,
		[id]
	);

	return result.rows[0] || null;
};

module.exports = {
	createEvent,
	getPublishedEvents,
	getOrganizerDashboardEvents,
	getEventById,
	updateEvent,
	cancelEvent,
};
