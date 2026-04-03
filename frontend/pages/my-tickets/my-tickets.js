const messageEl = document.getElementById('message');
const ticketsContainer = document.getElementById('ticketsContainer');
const qrModal = document.getElementById('qrModal');
const qrModalImage = document.getElementById('qrModalImage');
const qrModalTitle = document.getElementById('qrModalTitle');
const qrModalCode = document.getElementById('qrModalCode');

renderNav('my-tickets');

if (!Auth.requireAuth()) {
	// redirected
}

const copyResetTimers = new WeakMap();

const fallbackCopyText = (text) => {
	const input = document.createElement('textarea');
	input.value = text;
	input.setAttribute('readonly', '');
	input.style.position = 'absolute';
	input.style.left = '-9999px';
	document.body.appendChild(input);
	input.select();
	document.execCommand('copy');
	document.body.removeChild(input);
};

const copyText = async (text) => {
	if (navigator.clipboard && window.isSecureContext) {
		await navigator.clipboard.writeText(text);
		return;
	}

	fallbackCopyText(text);
};

const setCopyFeedback = (button, feedbackEl, message, isError = false) => {
	const existingTimer = copyResetTimers.get(button);
	if (existingTimer) {
		window.clearTimeout(existingTimer);
	}

	feedbackEl.textContent = message;
	feedbackEl.style.color = isError ? 'var(--error-text)' : 'var(--accent-strong)';
	button.textContent = isError ? 'Try again' : 'Copied';

	const timer = window.setTimeout(() => {
		feedbackEl.textContent = '';
		button.textContent = 'Copy ticket number';
		copyResetTimers.delete(button);
	}, 1800);

	copyResetTimers.set(button, timer);
};

const openQrModal = (ticket) => {
	if (!ticket?.qr_code_data) {
		return;
	}

	qrModalImage.src = ticket.qr_code_data;
	qrModalImage.alt = `Larger QR code for ${ticket.ticket_code || 'ticket'}`;
	qrModalTitle.textContent = ticket.event_title || 'Ticket QR';
	qrModalCode.textContent = ticket.ticket_code || '';
	qrModal.classList.remove('hidden');
	qrModal.setAttribute('aria-hidden', 'false');
	document.body.classList.add('modal-open');
};

const closeQrModal = () => {
	qrModal.classList.add('hidden');
	qrModal.setAttribute('aria-hidden', 'true');
	qrModalImage.removeAttribute('src');
	qrModalCode.textContent = '';
	document.body.classList.remove('modal-open');
};

const renderTickets = (tickets) => {
	ticketsContainer.innerHTML = '';

	if (!tickets.length) {
		ticketsContainer.innerHTML = `
			<div class="empty">
				<div class="empty-icon">${Icons.ticket}</div>
				<h3>No tickets yet</h3>
				<p>Browse <a href="/events">available events</a> and reserve your first pass.</p>
			</div>`;
		return;
	}

	const grid = document.createElement('div');
	grid.className = 'tickets-grid';

	tickets.forEach((ticket) => {
		const card = document.createElement('article');
		card.className = 'ticket-pass';

		const eventStatus = ticket.event_status ? statusBadge(ticket.event_status) : '';

		card.innerHTML = `
			<div class="ticket-pass__main">
				<div class="ticket-pass__top">
					<div>
						<div class="ticket-pass__eyebrow">Event Flow pass</div>
						<h3 class="ticket-pass__title">${escapeHtml(ticket.event_title || 'Untitled event')}</h3>
						<p class="ticket-pass__subcopy">Keep this pass ready at the venue for a smooth check-in.</p>
					</div>
					<div class="ticket-pass__status-stack">
						${statusBadge(ticket.booking_status)}
						${eventStatus}
					</div>
				</div>

				<div class="ticket-pass__details">
					<div class="ticket-pass__detail">
						<span class="ticket-pass__label">Venue</span>
						<span class="ticket-pass__value">${escapeHtml(ticket.event_location || '--')}</span>
					</div>
					<div class="ticket-pass__detail">
						<span class="ticket-pass__label">Start</span>
						<span class="ticket-pass__value">${formatDateTime(ticket.event_start_datetime)}</span>
					</div>
					<div class="ticket-pass__detail">
						<span class="ticket-pass__label">End</span>
						<span class="ticket-pass__value">${formatDateTime(ticket.event_end_datetime)}</span>
					</div>
					<div class="ticket-pass__detail">
						<span class="ticket-pass__label">Ticket number</span>
						<code class="ticket-pass__code">${escapeHtml(ticket.ticket_code)}</code>
					</div>
				</div>

				<div class="ticket-pass__footer">
					<div>
						<span class="ticket-pass__footer-title">Entry ready</span>
						<p>Present the QR code when you arrive. Validators will confirm this pass in real time.</p>
					</div>
					<div class="ticket-pass__actions"></div>
					<p class="ticket-pass__feedback" aria-live="polite"></p>
				</div>
			</div>`;

		const actionsEl = card.querySelector('.ticket-pass__actions');
		const feedbackEl = card.querySelector('.ticket-pass__feedback');

		const copyButton = document.createElement('button');
		copyButton.className = 'btn btn--secondary btn--sm';
		copyButton.type = 'button';
		copyButton.textContent = 'Copy ticket number';
		copyButton.addEventListener('click', async () => {
			try {
				await copyText(ticket.ticket_code || '');
				setCopyFeedback(copyButton, feedbackEl, 'Ticket number copied');
			} catch {
				setCopyFeedback(copyButton, feedbackEl, 'Unable to copy ticket number', true);
			}
		});
		actionsEl.appendChild(copyButton);

		if (ticket.qr_code_data) {
			const scanButton = document.createElement('button');
			scanButton.className = 'btn btn--primary btn--sm';
			scanButton.type = 'button';
			scanButton.textContent = 'Scan ticket';
			scanButton.addEventListener('click', () => openQrModal(ticket));
			actionsEl.appendChild(scanButton);
		}

		const qrPanel = document.createElement('div');
		qrPanel.className = 'ticket-pass__qr';

		if (ticket.qr_code_data) {
			qrPanel.innerHTML = `
				<div class="ticket-pass__qr-label">Scan at entry</div>
				<div class="ticket-pass__qr-frame">
					<img src="${ticket.qr_code_data}" alt="QR code for ${escapeHtml(ticket.ticket_code)}">
				</div>
				<div class="ticket-pass__qr-code">${escapeHtml(ticket.ticket_code)}</div>`;
		} else {
			qrPanel.innerHTML = `
				<div class="ticket-pass__qr-label">Scan at entry</div>
				<div class="ticket-pass__qr-empty">QR code unavailable</div>`;
		}

		card.appendChild(qrPanel);
		grid.appendChild(card);
	});

	ticketsContainer.appendChild(grid);
};

const loadTickets = async () => {
	showLoading(ticketsContainer);

	try {
		const data = await api.get('/tickets/my');
		renderTickets(data.tickets || []);
	} catch (error) {
		showAlert(messageEl, 'error', error.message);
		ticketsContainer.innerHTML = '';
	}
};

document.querySelectorAll('[data-close-qr-modal]').forEach((element) => {
	element.addEventListener('click', closeQrModal);
});

window.addEventListener('keydown', (event) => {
	if (event.key === 'Escape' && !qrModal.classList.contains('hidden')) {
		closeQrModal();
	}
});

loadTickets();
