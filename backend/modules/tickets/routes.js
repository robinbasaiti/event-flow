const express = require('express');
const controller = require('./controller');

const router = express.Router();

router.post('/book/:eventId', controller.bookTicket);
router.get('/my', controller.getMyTickets);

module.exports = router;
