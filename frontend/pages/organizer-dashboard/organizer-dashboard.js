const messageEl = document.getElementById('message');
const profileContainer = document.getElementById('profileContainer');
const eventsContainer = document.getElementById('eventsContainer');
const createForm = document.getElementById('createForm');
const createButton = document.getElementById('createButton');
const refreshButton = document.getElementById('refreshButton');

const normalizeProfile = (user) => {
	if (!user) {
		return null;
	}

	return {
		full_name: user.full_name || user.fullName || 'Unknown organizer',
		email: user.email || 'No email available',
		role: user.role || 'Organizer',
	};
};

const getBookedCount = (event) => Number(event?.stats?.total_tickets_booked ?? 0);

const getRemainingCapacity = (event) => {
	const fallback = Math.max(Number(event?.capacity ?? 0) - getBookedCount(event), 0);
	return Number(event?.stats?.remaining_capacity ?? fallback);
};

const formatDateRange = (startDatetime, endDatetime) => {
	const startLabel = formatDateTime(startDatetime);
	const endLabel = formatDateTime(endDatetime);
	return `${startLabel} - ${endLabel}`;
};

const renderProfile = (profile) => {
	profileContainer.innerHTML = `
		<div class="dashboard-profile-shell">
			<div class="dashboard-profile-heading">
				<div>
					<p class="dashboard-section-kicker">Organizer account</p>
					<h3 class="dashboard-profile-name">${escapeHtml(profile.full_name)}</h3>
					<p class="dashboard-profile-copy">Track ticket demand, review attendee lists, and keep operations composed in one workspace.</p>
				</div>
				<span class="dashboard-role-pill">${escapeHtml(profile.role)}</span>
			</div>
			<div class="dashboard-profile-grid">
				<div class="dashboard-info-card">
					<span class="dashboard-info-label">Organizer name</span>
					<span class="dashboard-info-value">${escapeHtml(profile.full_name)}</span>
				</div>
				<div class="dashboard-info-card">
					<span class="dashboard-info-label">Email</span>
					<span class="dashboard-info-value">${escapeHtml(profile.email)}</span>
				</div>
				<div class="dashboard-info-card">
					<span class="dashboard-info-label">Role</span>
					<span class="dashboard-info-value">${escapeHtml(profile.role)}</span>
				</div>
			</div>
		</div>`;
};

const renderStat = (label, value, hint) => `
	<div class="dashboard-stat-card">
		<span class="dashboard-stat-label">${escapeHtml(label)}</span>
		<span class="dashboard-stat-value">${escapeHtml(String(value))}</span>
		<span class="dashboard-stat-hint">${escapeHtml(hint)}</span>
	</div>`;

const renderAttendees = (attendees) => {
	if (!attendees.length) {
		return `
			<div class="dashboard-inline-empty">
				<div class="empty-icon">${Icons.users}</div>
				<div>
					<h5>No attendees yet</h5>
					<p>Bookings for this event will appear here as soon as passes are reserved.</p>
				</div>
			</div>`;
	}

	const rows = attendees.map((attendee) => `
		<tr>
			<td>${escapeHtml(attendee.full_name || 'Unknown attendee')}</td>
			<td>${escapeHtml(attendee.email || '--')}</td>
			<td><code>${escapeHtml(attendee.ticket_code || '--')}</code></td>
			<td>${statusBadge(attendee.booking_status)}</td>
		</tr>`).join('');

	return `
		<div class="dashboard-table-wrap">
			<table class="dashboard-table">
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Ticket Code</th>
						<th>Pass Status</th>
					</tr>
				</thead>
				<tbody>${rows}</tbody>
			</table>
		</div>`;
};

const renderEvents = (events) => {
	if (!events.length) {
		eventsContainer.innerHTML = `
			<div class="empty">
				<div class="empty-icon">${Icons.calendar2}</div>
				<h3>No events yet</h3>
				<p>Publish your first event using the form above.</p>
			</div>`;
		return;
	}

	const eventCards = events.map((event) => {
		const bookedCount = getBookedCount(event);
		const remainingCapacity = getRemainingCapacity(event);
		const attendeeCount = Array.isArray(event.attendees) ? event.attendees.length : 0;

		return `
			<article class="organizer-event-card">
				<div class="organizer-event-header">
					<div class="organizer-event-heading">
						<h3 class="organizer-event-title">${escapeHtml(event.title || 'Untitled event')}</h3>
						<div class="organizer-event-meta">
							<div class="ev-detail">${Icons.mapPin}<span>${escapeHtml(event.location || 'No location')}</span></div>
							<div class="ev-detail">${Icons.calendar}<span>${escapeHtml(formatDateRange(event.start_datetime, event.end_datetime))}</span></div>
						</div>
					</div>
					<div class="organizer-event-summary">
						${statusBadge(event.status)}
						<span class="organizer-event-price">${escapeHtml(formatPrice(event.price))}</span>
					</div>
				</div>

				<div class="dashboard-stat-grid">
					${renderStat('Capacity', event.capacity ?? 0, 'Total seats configured')}
					${renderStat('Tickets booked', bookedCount, 'Active bookings')}
					${renderStat('Remaining capacity', remainingCapacity, 'Seats still available')}
					${renderStat('Attendee records', attendeeCount, 'Ticket rows on file')}
				</div>

				<section class="dashboard-attendee-section">
					<div class="dashboard-attendee-header">
						<div>
							<h4>Attendee List</h4>
							<p>Every booking for this event, including ticket code and the current pass status.</p>
						</div>
					</div>
					${renderAttendees(Array.isArray(event.attendees) ? event.attendees : [])}
				</section>
			</article>`;
	}).join('');

	eventsContainer.innerHTML = `<div class="organizer-events-stack">${eventCards}</div>`;
};

const loadProfile = async () => {
	const storedUser = normalizeProfile(Auth.getUser());

	if (storedUser) {
		renderProfile(storedUser);
		return storedUser;
	}

	showLoading(profileContainer);

	const response = await api.get('/auth/me');
	const profile = normalizeProfile(response.user);

	if (!profile) {
		throw new Error('Unable to load organizer profile.');
	}

	Auth.save(Auth.getToken(), response.user);
	renderProfile(profile);
	return profile;
};

const loadMyEvents = async () => {
	showLoading(eventsContainer);
	refreshButton.disabled = true;

	try {
		const data = await api.get('/events/my');
		renderEvents(Array.isArray(data.events) ? data.events : []);
	} catch (error) {
		showAlert(messageEl, 'error', error.message);
		eventsContainer.innerHTML = '';
	} finally {
		refreshButton.disabled = false;
	}
};

const createEvent = async (e) => {
	e.preventDefault();

	createButton.disabled = true;
	const originalHtml = createButton.innerHTML;
	createButton.textContent = 'Publishing...';

	try {
		const startVal = document.getElementById('startDatetime').value;
		const endVal = document.getElementById('endDatetime').value;

		if (!startVal || !endVal) {
			throw new Error('Start and end dates are required.');
		}

		const startDt = new Date(startVal);
		const endDt = new Date(endVal);

		if (Number.isNaN(startDt.getTime()) || Number.isNaN(endDt.getTime())) {
			throw new Error('Invalid date format.');
		}

		if (startDt.getTime() >= endDt.getTime()) {
			throw new Error('End date must be after start date.');
		}

		await api.post('/events', {
			title: document.getElementById('title').value.trim(),
			description: document.getElementById('description').value.trim(),
			location: document.getElementById('location').value.trim(),
			startDatetime: startDt.toISOString(),
			endDatetime: endDt.toISOString(),
			capacity: Number(document.getElementById('capacity').value),
			price: Number(document.getElementById('price').value),
			status: 'published',
		});

		showAlert(messageEl, 'success', 'Event published.');
		createForm.reset();
		await loadMyEvents();
	} catch (error) {
		showAlert(messageEl, 'error', error.message);
	} finally {
		createButton.disabled = false;
		createButton.innerHTML = originalHtml;
	}
};

const initializeDashboard = async () => {
	if (!Auth.requireAuth()) {
		return;
	}

	try {
		await loadProfile();
	} catch (error) {
		showAlert(messageEl, 'error', error.message);
		if (error.message === 'Unauthorized') {
			Auth.logout();
		}
		return;
	}

	renderNav('organizer-dashboard');

	refreshButton.addEventListener('click', loadMyEvents);
	createForm.addEventListener('submit', createEvent);

	await loadMyEvents();
};

initializeDashboard();
