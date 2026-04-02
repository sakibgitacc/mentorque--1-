const express = require('express');
const router = express.Router();
const ctrl = require('./calls.controller');
const { authenticate, authorize } = require('../../middleware/auth');

router.post('/book', authenticate, authorize('admin'), ctrl.bookCall);
router.get('/', authenticate, authorize('admin'), ctrl.getAllCalls);
router.get('/my', authenticate, authorize('user', 'mentor'), ctrl.getMyCalls);
router.patch('/:id/status', authenticate, authorize('admin'), ctrl.updateStatus);

module.exports = router;
