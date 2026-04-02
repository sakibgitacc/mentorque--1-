// calls.service.js
const supabase = require('../../config/db');

const bookCall = async ({ userId, mentorId, callType, scheduledAt, durationMins, notes, adminId }) => {
  // Check no double booking
  const { data: existing } = await supabase
    .from('calls')
    .select('id')
    .eq('mentor_id', mentorId)
    .eq('scheduled_at', scheduledAt)
    .neq('status', 'cancelled')
    .single();

  if (existing) {
    throw { statusCode: 409, message: 'Mentor already has a call at this time.' };
  }

  const { data, error } = await supabase
    .from('calls')
    .insert({
      user_id: userId,
      mentor_id: mentorId,
      call_type: callType,
      scheduled_at: scheduledAt,
      duration_mins: durationMins || 60,
      notes,
      booked_by: adminId,
      status: 'scheduled',
    })
    .select(`
      *,
      user:user_id (id, name, email),
      mentor:mentor_id (id, name, email)
    `)
    .single();

  if (error) throw { statusCode: 400, message: error.message };
  return data;
};

const getAllCalls = async (filters = {}) => {
  let query = supabase
    .from('calls')
    .select(`
      *,
      user:user_id (id, name, email, tags),
      mentor:mentor_id (id, name, email, tags)
    `)
    .order('scheduled_at', { ascending: false });

  if (filters.status) query = query.eq('status', filters.status);
  if (filters.callType) query = query.eq('call_type', filters.callType);
  if (filters.userId) query = query.eq('user_id', filters.userId);
  if (filters.mentorId) query = query.eq('mentor_id', filters.mentorId);

  const { data, error } = await query;
  if (error) throw { statusCode: 500, message: error.message };
  return data;
};

const updateCallStatus = async (callId, status) => {
  const { data, error } = await supabase
    .from('calls')
    .update({ status })
    .eq('id', callId)
    .select()
    .single();
  if (error) throw { statusCode: 400, message: error.message };
  return data;
};

const getMyCalls = async (userId) => {
  const { data, error } = await supabase
    .from('calls')
    .select(`
      *,
      mentor:mentor_id (id, name, email),
      user:user_id (id, name, email)
    `)
    .or(`user_id.eq.${userId},mentor_id.eq.${userId}`)
    .order('scheduled_at', { ascending: true });

  if (error) throw { statusCode: 500, message: error.message };
  return data;
};

module.exports = { bookCall, getAllCalls, updateCallStatus, getMyCalls };
