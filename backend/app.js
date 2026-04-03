const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');
const { errorHandler } = require('./middleware/errorMiddleware');
const authRoutes = require('./modules/auth/routes');
const eventRoutes = require('./modules/events/routes');
const ticketRoutes = require('./modules/tickets/routes');
const validationRoutes = require('./modules/validations/routes');

dotenv.config();

const app = express();
const frontendRoot = path.join(__dirname, '..', 'frontend');
const pageRoot = path.join(frontendRoot, 'pages');

const sendPage = (pageDirectory) => (_req, res) => {
	res.sendFile(path.join(pageRoot, pageDirectory, 'index.html'));
};

const pageRoutes = {
	'/': 'index',
	'/landing': 'index',
	'/login': 'login',
	'/register': 'register',
	'/events': 'home',
	'/home': 'home',
	'/my-tickets': 'my-tickets',
	'/scanner': 'scanner',
	'/organizer-dashboard': 'organizer-dashboard',
	'/pages/index/index.html': 'index',
	'/pages/login/index.html': 'login',
	'/pages/register/index.html': 'register',
	'/pages/home/index.html': 'home',
	'/pages/my-tickets/index.html': 'my-tickets',
	'/pages/scanner/index.html': 'scanner',
	'/pages/organizer-dashboard/index.html': 'organizer-dashboard',
};

app.use(cors());
app.use(express.json());

// Serve frontend as static files
app.use(express.static(frontendRoot));

Object.entries(pageRoutes).forEach(([routePath, pageDirectory]) => {
	app.get(routePath, sendPage(pageDirectory));
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/validations', validationRoutes);

app.get('/api/health', (_req, res) => {
	res.json({ status: 'ok' });
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;
