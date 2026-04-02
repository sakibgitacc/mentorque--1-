const { z } = require('zod');
const availService = require('./availability.service');

const slotSchema = z.object({
  slots: z.array(z.object({
    day_of_week: z.number().int().min(0).max(6),
    start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    is_recurring: z.boolean().default(true),
    date: z.string().optional().nullable(),
  })).min(1),
});

const addSlots = async (req, res, next) => {
  try {
    const { slots } = slotSchema.parse(req.body);
    const data = await availService.addSlots(req.user.id, slots);
    res.status(201).json({ success: true, data });
  } catch (err) { next(err); }
};

const getMySlots = async (req, res, next) => {
  try {
    const data = await availService.getMySlots(req.user.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const deleteSlot = async (req, res, next) => {
  try {
    const result = await availService.deleteSlot(req.params.id, req.user.id);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const getOverlap = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.query.userId;
    const mentorId = req.params.mentorId || req.query.mentorId;
    if (!userId || !mentorId) throw { statusCode: 400, message: 'userId and mentorId are required' };
    const data = await availService.getOverlap(userId, mentorId);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

module.exports = { addSlots, getMySlots, deleteSlot, getOverlap };
