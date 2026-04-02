// ==================== availability.service.js ====================
const supabase = require('../../config/db');

const addSlots = async (userId, slots) => {
  // slots: [{ day_of_week, start_time, end_time, is_recurring, date }]
  const toInsert = slots.map((s) => ({ ...s, user_id: userId }));

  const { data, error } = await supabase
    .from('availability')
    .insert(toInsert)
    .select();

  if (error) throw { statusCode: 400, message: error.message };
  return data;
};

const getMySlots = async (userId) => {
  const { data, error } = await supabase
    .from('availability')
    .select('*')
    .eq('user_id', userId)
    .order('day_of_week', { ascending: true });

  if (error) throw { statusCode: 400, message: error.message };
  return data;
};

const deleteSlot = async (slotId, userId) => {
  const { error } = await supabase
    .from('availability')
    .delete()
    .eq('id', slotId)
    .eq('user_id', userId);

  if (error) throw { statusCode: 400, message: error.message };
  return { message: 'Slot deleted.' };
};

// Get overlap between user and mentor availability
const getOverlap = async (userId, mentorId) => {
  const [userSlots, mentorSlots] = await Promise.all([
    supabase.from('availability').select('*').eq('user_id', userId),
    supabase.from('availability').select('*').eq('user_id', mentorId),
  ]);

  const overlap = [];

  for (const uSlot of userSlots.data || []) {
    for (const mSlot of mentorSlots.data || []) {
      // Match by day_of_week
      if (uSlot.day_of_week !== mSlot.day_of_week) continue;

      // Find time overlap
      const start = uSlot.start_time > mSlot.start_time ? uSlot.start_time : mSlot.start_time;
      const end = uSlot.end_time < mSlot.end_time ? uSlot.end_time : mSlot.end_time;

      if (start < end) {
        overlap.push({
          day_of_week: uSlot.day_of_week,
          start_time: start,
          end_time: end,
        });
      }
    }
  }

  return overlap;
};

const getUserSlotsById = async (userId) => {
  const { data, error } = await supabase
    .from('availability')
    .select('*')
    .eq('user_id', userId);
  if (error) throw { statusCode: 400, message: error.message };
  return data;
};

module.exports = { addSlots, getMySlots, deleteSlot, getOverlap, getUserSlotsById };
