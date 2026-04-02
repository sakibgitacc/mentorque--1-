const { z } = require('zod');
const callsService = require('./calls.service');

const bookCallSchema = z.object({
  userId: z.string().uuid(),
  mentorId: z.string().uuid(),
  callType: z.enum(['resume_revamp', 'job_market_guidance', 'mock_interview']),
  scheduledAt: z.string().datetime(),
  durationMins: z.number().int().min(30).max(120).default(60),
  notes: z.string().optional(),
});

const bookCall = async (req, res, next) => {
  try {
    const data = bookCallSchema.parse(req.body);
    const call = await callsService.bookCall({ ...data, adminId: req.user.id });
    res.status(201).json({ success: true, data: call });
  } catch (err) { next(err); }
};

const getAllCalls = async (req, res, next) => {
  try {
    const data = await callsService.getAllCalls(req.query);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const getMyCalls = async (req, res, next) => {
  try {
    const data = await callsService.getMyCalls(req.user.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['scheduled', 'completed', 'cancelled']),
    }).parse(req.body);
    const data = await callsService.updateCallStatus(req.params.id, status);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

module.exports = { bookCall, getAllCalls, getMyCalls, updateStatus };
