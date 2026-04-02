// ==================== auth.service.js ====================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../../config/db');

const login = async ({ email, password, role }) => {
  // Fetch user by email only; the backend will determine actual role from the stored user.
  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email.toLowerCase())
    .single();

  if (error || !user) {
    throw { statusCode: 401, message: 'Invalid credentials or role mismatch.' };
  }

  // Allow login regardless of the current login route; role is detected from the user record.
  if (role && user.role !== role) {
    console.warn(`Login role mismatch: requested=${role} stored=${user.role}. Using stored role.`);
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw { statusCode: 401, message: 'Invalid credentials.' };
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      tags: user.tags,
      description: user.description,
    },
  };
};

const getMe = async (userId) => {
  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, email, role, tags, description, created_at')
    .eq('id', userId)
    .single();

  if (error || !user) throw { statusCode: 404, message: 'User not found.' };
  return user;
};

module.exports = { login, getMe };
