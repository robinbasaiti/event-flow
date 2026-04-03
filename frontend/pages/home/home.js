const messageEl = document.getElementById('message');
const eventsContainer = document.getElementById('eventsContainer');
const bookingResult = document.getElementById('bookingResult');
const bookingEventTitle = document.getElementById('bookingEventTitle');
const bookingTicketCode = document.getElementById('bookingTicketCode');
const bookingStatusEl = document.getElementById('bookingStatus');
const bookingQrImg = document.getElementById('bookingQrImg');
const bookingQrBox = document.getElementById('bookingQrBox');

const BOOK_BUTTON_ICON = `
	<svg class="booking-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z"/>
		<path d="M13 5v2"/>
		<path d="M13 17v2"/>
		<path d="M13 11v2"/>
	</svg>`;
const BOOKED_BUTTON_ICON = `
	<svg class="booking-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
		<polyline points="22 4 12 14.01 9 11.01"/>
	</svg>`;
const BOOKING_SPINNER = '<span class="btn-spinner" aria-hidden="true"></span>';

const bookedEventIds = new Set();
let activeBookingEventId = '';

renderNav('home');

const getBookingButtons = () => Array.from(document.querySelectorAll('.js-book-ticket'));

const getEventId = (value) => String(value ?? '');

const getEventDateBadge = (value) => {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return { month: 'TBD', day: '--', weekday: 'Date pending' };
	}

	return {
		month: date.toLocaleDateString(undefined, { month: 'short' }),
		day: date.toLocaleDateString(undefined, { day: '2-digit' }),
		weekday: date.toLocaleDateString(undefined, { weekday: 'long' }),
	};
};

const syncBookingButtons = () => {
	getBookingButtons().forEach((button) => {
		const eventId = getEventId(button.dataset.eventId);
		const isBooked = bookedEventIds.has(eventId);
		const isLoading = activeBookingEventId === eventId;
		const isDisabled = Boolean(activeBookingEventId) || isBooked;
		const card = button.closest('.ev-card');

		button.disabled = isDisabled;
		button.setAttribute('aria-busy', isLoading ? 'true' : 'false');
		button.className = `btn btn--sm js-book-ticket booking-action-btn ${isBooked ? 'btn--success is-booked' : 'btn--primary'}${isLoading ? ' is-loading' : ''}`;

		if (isBooked) {
			button.innerHTML = `${BOOKED_BUTTON_ICON}<span>Pass ready</span>`;
		} else if (isLoading) {
			button.innerHTML = `${BOOKING_SPINNER}<span>Reserving...</span>`;
		} else {
			button.innerHTML = `${BOOK_BUTTON_ICON}<span>Reserve pass</span>`;
		}

		if (card) {
			card.classList.toggle('ev-card--booked', isBooked);
		}
	});
};

const showBookingResult = (ticket, eventTitle) => {
	bookingResult.classList.remove('hidden');
	bookingEventTitle.textContent = eventTitle || 'Selected event';
	bookingTicketCode.textContent = ticket.ticket_code || '--';
	bookingStatusEl.innerHTML = statusBadge(ticket.booking_status || 'confirmed');

	if (ticket.qr_code_data) {
		bookingQrImg.src = ticket.qr_code_data;
		bookingQrImg.alt = `QR code for ${ticket.ticket_code}`;
		bookingQrBox.classList.remove('booking-qr--empty');
	} else {
		bookingQrImg.removeAttribute('src');
		bookingQrImg.alt = 'QR code unavailable';
		bookingQrBox.classList.add('booking-qr--empty');
	}

	bookingResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const bookTicket = async (event) => {
	const eventId = getEventId(event.id);

	if (!Auth.isLoggedIn()) {
		showAlert(messageEl, 'error', 'Sign in to reserve a pass for this event.');
		return;
	}

	if (activeBookingEventId || bookedEventIds.has(eventId)) {
		return;
	}

	activeBookingEventId = eventId;
	syncBookingButtons();

	try {
		const data = await api.post(`/tickets/book/${event.id}`);
		bookedEventIds.add(eventId);
		showBookingResult(data.ticket, event.title);
		showAlert(messageEl, 'success', `Your pass for ${event.title} is ready below.`);
	} catch (error) {
		showAlert(messageEl, 'error', error.message);
	} finally {
		activeBookingEventId = '';
		syncBookingButtons();
	}
};

const renderEvents = (events) => {
	eventsContainer.innerHTML = '';

	if (!events.length) {
		eventsContainer.innerHTML = `
			<div class="empty">
				<div class="empty-icon">${Icons.emptyBox}</div>
				<h3>No events are live right now</h3>
				<p>New published events will appear here as soon as they are available.</p>
			</div>`;
		return;
	}

	const grid = document.createElement('div');
	grid.className = 'grid grid--2col events-grid';

	events.forEach((event) => {
		const dateBadge = getEventDateBadge(event.start_datetime);
		const card = document.createElement('article');
		card.className = 'ev-card';

		const priceLabel = Number(event.price) === 0
			? '<span class="ev-price ev-price--free">Free</span>'
			: `<span class="ev-price">${escapeHtml(formatPrice(event.price))}</span>`;

		card.innerHTML = `
			<div class="ev-card-head">
				<div class="ev-card-date">
					<span class="ev-card-month">${escapeHtml(dateBadge.month)}</span>
					<span class="ev-card-day">${escapeHtml(dateBadge.day)}</span>
					<span class="ev-card-weekday">${escapeHtml(dateBadge.weekday)}</span>
				</div>
				${statusBadge(event.status || 'published')}
			</div>
			<div class="ev-card-body">
				<div>
					<h3 class="ev-card-title">${escapeHtml(event.title)}</h3>
					${event.description ? `<p class="ev-card-desc mt-4">${escapeHtml(event.description)}</p>` : ''}
				</div>
				<div class="ev-card-details">
					<div class="ev-detail">${Icons.mapPin}<span>${escapeHtml(event.location || 'Location to be announced')}</span></div>
					<div class="ev-detail">${Icons.calendar}<span>${formatDateTime(event.start_datetime)} to ${formatDateTime(event.end_datetime)}</span></div>
					<div class="ev-detail">${Icons.users}<span>${escapeHtml(String(event.capacity))} seats available</span></div>
				</div>
			</div>
			<div class="ev-card-footer">
				<div class="ev-card-footer-meta">
					${priceLabel}
					<p class="ev-card-footer-copy">Reserve in seconds and receive your QR pass immediately.</p>
				</div>
				<span class="ev-card-book-slot"></span>
			</div>`;

		const button = document.createElement('button');
		button.className = 'btn btn--primary btn--sm js-book-ticket booking-action-btn';
		button.type = 'button';
		button.dataset.eventId = getEventId(event.id);
		button.innerHTML = `${BOOK_BUTTON_ICON}<span>Reserve pass</span>`;
		button.addEventListener('click', () => bookTicket(event));

		card.querySelector('.ev-card-book-slot').replaceWith(button);
		grid.appendChild(card);
	});

	eventsContainer.appendChild(grid);
	syncBookingButtons();
};

const loadEvents = async () => {
	showLoading(eventsContainer);

	try {
		const data = await api.get('/events');
		renderEvents(Array.isArray(data.events) ? data.events : []);
	} catch (error) {
		showAlert(messageEl, 'error', error.message);
		eventsContainer.innerHTML = '';
	}
};

loadEvents();
