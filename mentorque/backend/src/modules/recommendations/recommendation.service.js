const { GoogleGenerativeAI } = require('@google/generative-ai');
const supabase = require('../../config/db');
const logger = require('../../config/logger');

require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 🎯 Call Type Rules
const CALL_TYPE_REQUIREMENTS = {
  resume_revamp: { preferredTags: ['big_tech', 'senior_developer'] },
  job_market_guidance: { preferredTags: ['good_communication'] },
  mock_interview: { preferredTags: [] },
};

// 🔹 Better Similarity
const similarity = (a, b) => {
  if (!a || !b) return 0.2;
  const t1 = a.toLowerCase().split(/\W+/);
  const t2 = b.toLowerCase().split(/\W+/);
  const match = t1.filter(x => t2.includes(x)).length;
  return match / Math.max(t1.length, t2.length);
};

// 🔥 MAIN FUNCTION
const getRecommendations = async (userId, callType) => {
  try {
    const rules = CALL_TYPE_REQUIREMENTS[callType];
    if (!rules) throw { statusCode: 400, message: 'Invalid call type' };

    // 👤 Get User
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    // 👨‍🏫 Get Mentors
    const { data: mentors } = await supabase
      .from('users')
      .select(`
        id, name, tags, description,
        mentor_metadata (tags, company, domain, description)
      `)
      .eq('role', 'mentor');

    if (!user || !mentors) throw new Error('User or mentors not found');

    const userText = `${user.description || ''} ${(user.tags || []).join(' ')}`;

    // 🔥 SCORING ENGINE (SUPER ADVANCED)
    const scored = mentors.map(m => {
      const mentorText = `
        ${m.description || ''}
        ${m.mentor_metadata?.description || ''}
        ${(m.tags || []).join(' ')}
        ${(m.mentor_metadata?.tags || []).join(' ')}
      `;

      let baseScore = similarity(userText, mentorText);

      // 🎯 TAG MATCH
      const tagScore = rules.preferredTags.filter(tag =>
        m.tags?.includes(tag) || m.mentor_metadata?.tags?.includes(tag)
      ).length * 0.3;

      // 🎯 DOMAIN MATCH
      const domainScore =
        m.mentor_metadata?.domain &&
        userText.toLowerCase().includes(m.mentor_metadata.domain.toLowerCase())
          ? 0.3
          : 0;

      // 🎯 COMPANY BONUS
      const companyScore = m.mentor_metadata?.company ? 0.1 : 0;

      // 🎯 EXPERIENCE BOOST
      const experienceScore =
        (m.mentor_metadata?.tags || []).includes('senior_developer') ? 0.15 : 0;

      // 🔥 FINAL SCORE
      let finalScore = baseScore + tagScore + domainScore + companyScore + experienceScore;

      // 🔥 NORMALIZE (IMPORTANT)
      finalScore = Math.min(finalScore, 1);

      // 🔥 SCALE TO HIGH PERCENT (IMPORTANT)
      finalScore = 0.5 + finalScore * 0.5;

      return {
        mentor: m,
        score: finalScore,
        matchReasons: getMatchReasons(m, rules, callType),
      };
    });

    // 🔥 SORT BEST FIRST
    scored.sort((a, b) => b.score - a.score);

    const top5 = scored.slice(0, 5);

    // 🤖 AI Insight
    const aiInsight = await getAIInsight(user, top5, callType);

    return {
      recommendations: top5,
      aiInsight,
    };

  } catch (err) {
    logger.error('Recommendation Error:', err);
    throw err;
  }
};

// 🔥 MATCH REASONS
const getMatchReasons = (mentor, rules, callType) => {
  const reasons = [];
  const allTags = [...(mentor.tags || []), ...(mentor.mentor_metadata?.tags || [])];

  if (callType === 'resume_revamp' && allTags.includes('big_tech'))
    reasons.push('Big Tech Experience');

  if (callType === 'resume_revamp' && allTags.includes('senior_developer'))
    reasons.push('Senior Developer');

  if (callType === 'job_market_guidance' && allTags.includes('good_communication'))
    reasons.push('Excellent Communicator');

  if (mentor.mentor_metadata?.company)
    reasons.push(`Works at ${mentor.mentor_metadata.company}`);

  if (mentor.mentor_metadata?.domain)
    reasons.push(`Domain: ${mentor.mentor_metadata.domain}`);

  return reasons.length > 0 ? reasons : ['Good overall match'];
};

// 🤖 AI INSIGHT (FIXED)
const getAIInsight = async (user, recs, callType) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return 'AI disabled (no API key)';
    }

    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash-latest', // ✅ correct model
    });

    const topMentor = recs[0]?.mentor;

    const prompt = `
You are an expert mentor matching AI.

User profile: ${user.description || 'Not provided'}
User tags: ${(user.tags || []).join(', ')}

Top mentor: ${topMentor?.name}
Company: ${topMentor?.mentor_metadata?.company || 'N/A'}
Domain: ${topMentor?.mentor_metadata?.domain || 'N/A'}

Explain in 2 short sentences why this mentor is best match.
`;

    const result = await model.generateContent(prompt);

    return result?.response?.text?.() || 'AI insight generated';

  } catch (err) {
    logger.error('AI failed:', err?.message);

    return `Best match based on strong profile similarity. ${
      recs[0]?.mentor?.mentor_metadata?.company
        ? `Mentor works at ${recs[0].mentor.mentor_metadata.company}.`
        : ''
    }`;
  }
};

module.exports = { getRecommendations };