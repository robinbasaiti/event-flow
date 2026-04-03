const express = require('express');
const controller = require('./controller');

const router = express.Router();

router.post('/', controller.createEvent);
router.get('/', controller.getEvents);
router.get('/my', controller.getMyEvents);
router.get('/:id', controller.getEvent);
router.put('/:id', controller.updateEvent);
router.delete('/:id', controller.cancelEvent);

module.exports = router;
