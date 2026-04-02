const express = require('express');
const router = express.Router();
const ctrl = require('./availability.controller');
const { authenticate, authorize } = require('../../middleware/auth');

// User & Mentor can manage their own slots
router.post('/', authenticate, authorize('user', 'mentor'), ctrl.addSlots);
router.get('/my', authenticate, authorize('user', 'mentor'), ctrl.getMySlots);
router.delete('/:id', authenticate, authorize('user', 'mentor'), ctrl.deleteSlot);

// Admin only — check overlap between user and mentor
router.get('/overlap', authenticate, authorize('admin'), ctrl.getOverlap);
router.get('/overlap/:userId/:mentorId', authenticate, authorize('admin'), ctrl.getOverlap);

module.exports = router;
