// users.service.js
const supabase = require('../../config/db');

const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, role, tags, description, created_at')
    .eq('role', 'user')
    .order('created_at', { ascending: false });
  if (error) throw { statusCode: 500, message: error.message };
  return data;
};

const getAllMentors = async () => {
  const { data, error } = await supabase
    .from('users')
    .select(`
      id, name, email, role, tags, description, created_at,
      mentor_metadata (id, tags, description, company, domain)
    `)
    .eq('role', 'mentor')
    .order('created_at', { ascending: false });
  if (error) throw { statusCode: 500, message: error.message };
  return data;
};

const updateMentorMetadata = async (mentorId, metadata) => {
  const { data: existing } = await supabase
    .from('mentor_metadata')
    .select('id')
    .eq('mentor_id', mentorId)
    .single();

  let result;
  if (existing) {
    result = await supabase
      .from('mentor_metadata')
      .update(metadata)
      .eq('mentor_id', mentorId)
      .select()
      .single();
  } else {
    result = await supabase
      .from('mentor_metadata')
      .insert({ ...metadata, mentor_id: mentorId })
      .select()
      .single();
  }

  if (result.error) throw { statusCode: 400, message: result.error.message };
  return result.data;
};

const updateUserProfile = async (userId, updates, requestingUser) => {
  // Users can update their own profile; admins can update anyone
  if (requestingUser.role !== 'admin' && requestingUser.id !== userId) {
    throw { statusCode: 403, message: 'Not authorized.' };
  }

  const allowed = ['tags', 'description'];
  const filtered = Object.fromEntries(
    Object.entries(updates).filter(([k]) => allowed.includes(k))
  );

  const { data, error } = await supabase
    .from('users')
    .update(filtered)
    .eq('id', userId)
    .select('id, name, email, role, tags, description')
    .single();

  if (error) throw { statusCode: 400, message: error.message };
  return data;
};

module.exports = { getAllUsers, getAllMentors, updateMentorMetadata, updateUserProfile };
