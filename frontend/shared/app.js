// ============================================================================
// Event Flow - Shared Frontend Utilities
// ============================================================================

const API_BASE = window.location.origin + '/api';

// --- Inline SVG icons (16x16 stroke icons) ---
const Icons = {
	calendar:  '<svg class="ev-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
	mapPin:    '<svg class="ev-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
	users:     '<svg class="ev-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
	ticket:    '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
	search:    '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
	calendar2: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>',
	checkCircle: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
	emptyBox:  '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
};

// --- Auth helpers ---

const Auth = {
	getToken() {
		return localStorage.getItem('authToken') || '';
	},

	getUser() {
		try {
			return JSON.parse(localStorage.getItem('authUser') || 'null');
		} catch {
			return null;
		}
	},

	save(token, user) {
		localStorage.setItem('authToken', token);
		localStorage.setItem('authUser', JSON.stringify(user));
	},

	logout() {
		localStorage.removeItem('authToken');
		localStorage.removeItem('authUser');
		window.location.href = '/login';
	},

	isLoggedIn() {
		return Boolean(this.getToken());
	},

	requireAuth() {
		if (!this.isLoggedIn()) {
			window.location.href = '/login';
			return false;
		}
		return true;
	},

	headers() {
		const h = { 'Content-Type': 'application/json' };
		const token = this.getToken();
		if (token) h['Authorization'] = `Bearer ${token}`;
		return h;
	},
};

// --- Fetch wrapper ---

const api = {
	async get(path) {
		const res = await fetch(`${API_BASE}${path}`, { headers: Auth.headers() });
		const data = await res.json();
		if (!res.ok) throw new Error(data.message || 'Request failed');
		return data;
	},

	async post(path, body = {}) {
		const res = await fetch(`${API_BASE}${path}`, {
			method: 'POST',
			headers: Auth.headers(),
			body: JSON.stringify(body),
		});
		const data = await res.json();
		if (!res.ok) throw new Error(data.message || 'Request failed');
		return data;
	},

	async put(path, body = {}) {
		const res = await fetch(`${API_BASE}${path}`, {
			method: 'PUT',
			headers: Auth.headers(),
			body: JSON.stringify(body),
		});
		const data = await res.json();
		if (!res.ok) throw new Error(data.message || 'Request failed');
		return data;
	},

	async del(path) {
		const res = await fetch(`${API_BASE}${path}`, {
			method: 'DELETE',
			headers: Auth.headers(),
		});
		const data = await res.json();
		if (!res.ok) throw new Error(data.message || 'Request failed');
		return data;
	},
};

// --- Formatting helpers ---

function formatDateTime(value) {
	if (!value) return '--';
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return value;
	return d.toLocaleDateString(undefined, {
		year: 'numeric', month: 'short', day: 'numeric',
		hour: '2-digit', minute: '2-digit',
	});
}

function formatPrice(value) {
	const n = Number(value);
	if (n === 0) return 'Free';
	return `$${n.toFixed(2)}`;
}

function statusBadge(status) {
	const s = (status || 'unknown').toLowerCase();
	return `<span class="badge badge-${escapeAttr(s)}">${escapeHtml(status || 'Unknown')}</span>`;
}

// --- XSS prevention ---

function escapeHtml(str) {
	if (str == null) return '';
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function escapeAttr(str) { return escapeHtml(str); }

// --- Navigation ---

function renderNav(activePage) {
	const user = Auth.getUser();
	const role = user?.role;

	const links = [{ href: '/events', label: 'Events', id: 'home' }];

	if (role === 'Attendee')  links.push({ href: '/my-tickets', label: 'My tickets', id: 'my-tickets' });
	if (role === 'Organizer') links.push({ href: '/organizer-dashboard', label: 'Dashboard', id: 'organizer-dashboard' });
	if (role === 'Validator') links.push({ href: '/scanner', label: 'Scanner', id: 'scanner' });

	const linksHtml = links.map(l =>
		`<a href="${l.href}" class="${l.id === activePage ? 'active' : ''}">${escapeHtml(l.label)}</a>`
	).join('');

	let rightHtml = '';
	if (user) {
		rightHtml = `
			<div class="nav-right">
				<div class="nav-user">
					<div class="nav-user-info">
						<span class="nav-user-name">${escapeHtml(user.full_name)}</span>
						<span class="nav-user-role">${escapeHtml(role)}</span>
					</div>
				</div>
				<a href="#" class="nav-logout" id="logoutBtn">Log out</a>
			</div>`;
	} else {
		rightHtml = `
			<div class="nav-right">
				<a href="/login" class="nav-login-link">Sign in</a>
			</div>`;
	}

	const nav = document.createElement('nav');
	nav.className = 'nav';
	nav.innerHTML = `
		<div class="nav-inner">
			<a href="/" class="nav-brand">
				<span class="nav-brand-icon">EF</span>
				Event Flow
			</a>
			<div class="nav-links">${linksHtml}</div>
			${rightHtml}
		</div>`;

	document.body.prepend(nav);

	const logoutBtn = document.getElementById('logoutBtn');
	if (logoutBtn) {
		logoutBtn.addEventListener('click', (e) => {
			e.preventDefault();
			Auth.logout();
		});
	}
}

// --- Alert / Loading helpers ---

function showAlert(container, type, message) {
	if (typeof container === 'string') container = document.getElementById(container);
	container.className = `alert alert-${type}`;
	container.textContent = message;
	container.classList.remove('hidden');
}

function showLoading(container) {
	if (typeof container === 'string') container = document.getElementById(container);
	container.innerHTML = '<div class="loading"><div class="spinner"></div><span>Loading...</span></div>';
}
