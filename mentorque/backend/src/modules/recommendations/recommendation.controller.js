const { z } = require('zod');
const recService = require('./recommendation.service');

const getRecommendations = async (req, res, next) => {
  try {
    const schema = z.object({
      userId: z.string().uuid(),
      callType: z.enum(['resume_revamp', 'job_market_guidance', 'mock_interview']),
    });
    const { userId, callType } = schema.parse(req.query);
    const data = await recService.getRecommendations(userId, callType);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

module.exports = { getRecommendations };
