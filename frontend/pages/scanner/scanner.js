const SCAN_DEDUP_WINDOW_MS = 3000;
const RECENT_SCANS_LIMIT = 8;
const STATUS_REVERT_DELAY_MS = 2200;

const startButton = document.getElementById('startButton');
const stopButton = document.getElementById('stopButton');
const scannerContainer = document.getElementById('scannerContainer');
const scannerViewportHint = document.getElementById('scannerViewportHint');
const scannerStatusPanel = document.getElementById('scannerStatusPanel');
const scannerStatusState = document.getElementById('scannerStatusState');
const scannerStatusText = document.getElementById('scannerStatusText');
const manualForm = document.getElementById('manualForm');
const manualTicketCode = document.getElementById('manualTicketCode');
const manualValidateButton = document.getElementById('manualValidateButton');
const resultPanel = document.getElementById('resultPanel');
const resultState = document.getElementById('resultState');
const resultSummary = document.getElementById('resultSummary');
const resultMessage = document.getElementById('resultMessage');
const resultTicketCode = document.getElementById('resultTicketCode');
const resultAttendee = document.getElementById('resultAttendee');
const resultEventTitle = document.getElementById('resultEventTitle');
const resultScannedAt = document.getElementById('resultScannedAt');
const recentScansContainer = document.getElementById('recentScansContainer');

const MANUAL_BUTTON_DEFAULT_HTML = manualValidateButton.innerHTML;

const SCANNER_STATES = {
	idle: {
		tone: 'idle',
		label: 'Idle',
		text: 'Camera is off. Start the scanner or use manual validation below.',
	},
	requesting_camera: {
		tone: 'warning',
		label: 'Requesting camera',
		text: 'Checking camera access and preparing the live scanner.',
	},
	camera_active: {
		tone: 'success',
		label: 'Camera active',
		text: 'Camera is live. Present a QR code inside the frame.',
	},
	scan_received: {
		tone: 'info',
		label: 'Scan received',
		text: 'Pass captured. Validating now.',
	},
	scan_failed: {
		tone: 'error',
		label: 'Scan failed',
		text: 'Validation failed. Review the result and try again.',
	},
	camera_error: {
		tone: 'error',
		label: 'Camera error',
		text: 'The camera could not be started. Use manual validation if needed.',
	},
};

const RESULT_STATES = {
	idle: {
		tone: 'idle',
		label: 'Idle',
		summary: 'Ready for the next validation',
		message: 'Start the camera or enter a ticket code manually to validate access.',
	},
	valid: {
		tone: 'success',
		label: 'Valid',
		summary: 'Admission approved',
	},
	already_used: {
		tone: 'warning',
		label: 'Already Used',
		summary: 'Pass already used',
	},
	invalid: {
		tone: 'error',
		label: 'Invalid',
		summary: 'Pass could not be validated',
	},
	camera_error: {
		tone: 'error',
		label: 'Camera Error',
		summary: 'Scanner unavailable',
	},
	error: {
		tone: 'error',
		label: 'Error',
		summary: 'Validation failed',
	},
};

renderNav('scanner');

if (!Auth.requireAuth()) {
	// redirected
}

let html5Qrcode = null;
let isScannerRunning = false;
let isStartingScanner = false;
let isValidationInFlight = false;
let lastHandledScan = { code: '', at: 0 };
let recentScans = [];
let statusResetTimer = null;

const updateActionState = () => {
	startButton.disabled = isScannerRunning || isStartingScanner || isValidationInFlight;
	stopButton.disabled = !isScannerRunning || isValidationInFlight;
	manualValidateButton.disabled = isValidationInFlight;
	manualTicketCode.disabled = isValidationInFlight;

	if (isValidationInFlight) {
		manualValidateButton.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span><span>Validating...</span>';
	} else {
		manualValidateButton.innerHTML = MANUAL_BUTTON_DEFAULT_HTML;
	}

	scannerContainer.classList.toggle('active', isScannerRunning);
	scannerViewportHint.classList.toggle('hidden', isScannerRunning);
};

const setScannerState = (stateKey, customText, options = {}) => {
	const config = SCANNER_STATES[stateKey] || SCANNER_STATES.idle;

	clearTimeout(statusResetTimer);
	scannerStatusPanel.className = `scanner-status-panel scanner-status-panel--${config.tone}`;
	scannerStatusState.textContent = config.label;
	scannerStatusText.textContent = customText || config.text;

	if (options.revertToActive && isScannerRunning) {
		statusResetTimer = window.setTimeout(() => {
			setScannerState('camera_active');
		}, STATUS_REVERT_DELAY_MS);
	}
};

const setCurrentResult = (stateKey, data = {}) => {
	const config = RESULT_STATES[stateKey] || RESULT_STATES.error;

	resultPanel.className = `scan-result-panel scan-result-panel--${config.tone}`;
	resultState.textContent = config.label;
	resultSummary.textContent = data.summary || config.summary;
	resultMessage.textContent = data.message || config.message || 'No validation details available.';
	resultTicketCode.textContent = data.ticketCode || '--';
	resultAttendee.textContent = data.attendeeName || '--';
	resultEventTitle.textContent = data.eventTitle || '--';
	resultScannedAt.textContent = data.scannedAt ? formatDateTime(data.scannedAt) : '--';
};

const formatValidationLabel = (status) => {
	const normalized = String(status || 'invalid').replace(/_/g, ' ');
	return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const renderValidationPill = (status) => `
	<span class="validation-pill validation-pill--${escapeAttr(status)}">${escapeHtml(formatValidationLabel(status))}</span>`;

const renderRecentScans = () => {
	if (!recentScans.length) {
		recentScansContainer.innerHTML = `
			<div class="empty recent-scans-empty">
				<div class="empty-icon">${Icons.search}</div>
				<h3>No recent activity</h3>
				<p>Your latest validation attempts will appear here during this session.</p>
			</div>`;
		return;
	}

	const items = recentScans.map((entry) => {
		const meta = entry.attendeeName || entry.eventTitle
			? [entry.attendeeName, entry.eventTitle].filter(Boolean).join(' · ')
			: 'No attendee or event match found.';

		return `
			<article class="recent-scan-item recent-scan-item--${escapeAttr(entry.status)}">
				<div class="recent-scan-top">
					<div>
						<p class="recent-scan-time">${escapeHtml(formatDateTime(entry.scannedAt))}</p>
						<h4 class="recent-scan-code">${escapeHtml(entry.ticketCode || '--')}</h4>
					</div>
					${renderValidationPill(entry.status)}
				</div>
				<p class="recent-scan-meta">${escapeHtml(meta)}</p>
			</article>`;
	}).join('');

	recentScansContainer.innerHTML = `<div class="recent-scans-list">${items}</div>`;
};

const pushRecentScan = (entry) => {
	recentScans = [entry, ...recentScans].slice(0, RECENT_SCANS_LIMIT);
	renderRecentScans();
};

const normalizeValidationStatus = (status) => {
	const normalized = String(status || 'invalid').trim().toLowerCase().replace(/\s+/g, '_');

	if (normalized === 'valid') {
		return 'valid';
	}

	if (normalized === 'already_used') {
		return 'already_used';
	}

	return 'invalid';
};

const normalizeValidationResponse = (response, submittedTicketCode) => {
	const status = normalizeValidationStatus(response.status);

	return {
		status,
		message: response.message || RESULT_STATES[status].summary,
		ticketCode: response.ticket_code || response.ticket?.ticket_code || submittedTicketCode || '--',
		attendeeName: response.attendee_name || response.ticket?.attendee_full_name || null,
		eventTitle: response.event_title || response.ticket?.event_title || null,
		scannedAt: response.scanned_at || response.validation?.scanned_at || new Date().toISOString(),
	};
};

const createQrboxConfig = (width, height) => {
	const edge = Math.max(180, Math.min(Math.floor(Math.min(width, height) * 0.7), 280));
	return { width: edge, height: edge };
};

const getPreferredCamera = async () => {
	if (typeof Html5Qrcode.getCameras !== 'function') {
		return { facingMode: 'environment' };
	}

	const cameras = await Html5Qrcode.getCameras();
	if (!cameras.length) {
		throw new Error('No camera was found on this device.');
	}

	const rearCamera = cameras.find((camera) => /back|rear|environment/i.test(camera.label));
	return (rearCamera || cameras[0]).id;
};

const ensureScannerInstance = () => {
	if (!html5Qrcode) {
		html5Qrcode = new Html5Qrcode('qr-reader');
	}

	return html5Qrcode;
};

const stopScanner = async (options = {}) => {
	clearTimeout(statusResetTimer);

	if (html5Qrcode && isScannerRunning) {
		try {
			await html5Qrcode.stop();
		} catch (error) {
			console.error(error);
		}
	}

	isScannerRunning = false;
	isStartingScanner = false;
	updateActionState();

	if (!options.silent) {
		setScannerState('idle', options.text || SCANNER_STATES.idle.text);
	}
};

const handleValidationSuccess = (result, source) => {
	setCurrentResult(result.status, {
		message: result.message,
		ticketCode: result.ticketCode,
		attendeeName: result.attendeeName,
		eventTitle: result.eventTitle,
		scannedAt: result.scannedAt,
	});

	pushRecentScan(result);

	if (source === 'scanner') {
		if (result.status === 'invalid') {
			setScannerState('scan_failed', `No valid match for ${result.ticketCode}. Ready to try the next pass.`, {
				revertToActive: true,
			});
		} else if (result.status === 'already_used') {
			setScannerState('camera_active', `Camera active. ${result.ticketCode} has already been used. Ready for the next check-in.`);
		} else {
			setScannerState('camera_active', `Camera active. ${result.ticketCode} approved. Ready for the next guest.`);
		}
		return;
	}

	if (isScannerRunning) {
		setScannerState('camera_active', 'Camera active. Manual validation completed and ready for the next pass.');
	} else {
		setScannerState('idle', 'Manual validation completed. Start the scanner any time for live check-in.');
	}
};

const handleValidationFailure = (error, ticketCode, source) => {
	const scannedAt = new Date().toISOString();

	setCurrentResult('error', {
		summary: 'Validation failed',
		message: error.message || 'Unable to validate the pass right now.',
		ticketCode: ticketCode || '--',
		scannedAt,
	});

	if (source === 'scanner') {
		setScannerState('scan_failed', error.message || SCANNER_STATES.scan_failed.text, {
			revertToActive: true,
		});
		return;
	}

	if (!isScannerRunning) {
		setScannerState('idle', 'Manual validation failed. Check the code and try again.');
	}
};

const validateTicketCode = async (ticketCode, source) => {
	const normalizedTicketCode = String(ticketCode || '').trim();

	if (!normalizedTicketCode || isValidationInFlight) {
		return;
	}

	isValidationInFlight = true;
	updateActionState();

	if (source === 'scanner') {
		setScannerState('scan_received', `Pass ${normalizedTicketCode} captured. Validating now...`);
	}

	try {
		const response = await api.post('/validations/scan', { ticket_code: normalizedTicketCode });
		const result = normalizeValidationResponse(response, normalizedTicketCode);
		handleValidationSuccess(result, source);

		if (source === 'manual') {
			manualTicketCode.value = '';
		}
	} catch (error) {
		handleValidationFailure(error, normalizedTicketCode, source);
	} finally {
		isValidationInFlight = false;
		updateActionState();
	}
};

const handleScanSuccess = async (decodedText) => {
	const ticketCode = String(decodedText || '').trim();
	const now = Date.now();

	if (!ticketCode || isValidationInFlight) {
		return;
	}

	if (lastHandledScan.code === ticketCode && now - lastHandledScan.at < SCAN_DEDUP_WINDOW_MS) {
		return;
	}

	lastHandledScan = { code: ticketCode, at: now };
	await validateTicketCode(ticketCode, 'scanner');
};

const startScanner = async () => {
	if (isScannerRunning || isStartingScanner || isValidationInFlight) {
		return;
	}

	if (!Auth.isLoggedIn()) {
		setScannerState('camera_error', 'Please log in before starting the scanner.');
		return;
	}

	if (!window.Html5Qrcode) {
		setScannerState('camera_error', 'The QR scanner library did not load. Refresh and try again.');
		return;
	}

	isStartingScanner = true;
	updateActionState();
	setScannerState('requesting_camera');

	try {
		const cameraConfig = await getPreferredCamera();
		const scanner = ensureScannerInstance();

		await scanner.start(
			cameraConfig,
			{
				fps: 10,
				qrbox: createQrboxConfig,
				rememberLastUsedCamera: true,
				aspectRatio: 1.333334,
				disableFlip: false,
			},
			handleScanSuccess,
			() => {}
		);

		isStartingScanner = false;
		isScannerRunning = true;
		updateActionState();
		setScannerState('camera_active');
	} catch (error) {
		isStartingScanner = false;
		isScannerRunning = false;
		updateActionState();
		setScannerState('camera_error', error.message || SCANNER_STATES.camera_error.text);
		setCurrentResult('camera_error', {
			message: error.message || 'Camera access could not be started. Use manual validation if needed.',
			scannedAt: new Date().toISOString(),
		});
	}
};

startButton.addEventListener('click', startScanner);

stopButton.addEventListener('click', async () => {
	await stopScanner({
		text: 'Scanner stopped. Start it again when you are ready for the next guest.',
	});
});

manualForm.addEventListener('submit', async (event) => {
	event.preventDefault();

	const ticketCode = manualTicketCode.value.trim();
	if (!ticketCode) {
		setCurrentResult('error', {
			message: 'Enter a ticket code before running manual validation.',
			scannedAt: new Date().toISOString(),
		});
		return;
	}

	await validateTicketCode(ticketCode, 'manual');
});

window.addEventListener('beforeunload', () => {
	if (html5Qrcode && isScannerRunning) {
		html5Qrcode.stop().catch(() => {});
	}
});

setScannerState('idle');
setCurrentResult('idle');
renderRecentScans();
updateActionState();
