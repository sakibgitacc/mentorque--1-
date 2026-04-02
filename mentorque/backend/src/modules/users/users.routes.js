const express = require('express');
const router = express.Router();
const usersService = require('./users.service');
const { authenticate, authorize } = require('../../middleware/auth');
const { z } = require('zod');

// Admin: get all users
router.get('/', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const data = await usersService.getAllUsers();
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

// Admin: get all mentors
router.get('/mentors', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const data = await usersService.getAllMentors();
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

// Admin: update mentor metadata
router.put('/mentors/:id/metadata', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const schema = z.object({
      tags: z.array(z.string()).optional(),
      description: z.string().optional(),
      company: z.string().optional(),
      domain: z.string().optional(),
    });
    const metadata = schema.parse(req.body);
    const data = await usersService.updateMentorMetadata(req.params.id, metadata);
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

// User/Mentor: update own profile (tags & description)
router.put('/:id/profile', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({
      tags: z.array(z.string()).optional(),
      description: z.string().optional(),
    });
    const updates = schema.parse(req.body);
    const data = await usersService.updateUserProfile(req.params.id, updates, req.user);
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

module.exports = router;
