const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');

const BCRYPT_SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

const register = async (req, res, next) => {
  try {
    const { username, password, role } = req.body;
    const normalizedRole = role || 'STUDENT';

    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE username = ? LIMIT 1',
      [username]
    );

    if (existingUsers.length > 0) {
      return sendError(res, 409, 'Username \u0111\u00e3 t\u1ed3n t\u1ea1i');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const [result] = await pool.execute(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
      [username, passwordHash, normalizedRole]
    );

    const [createdUsers] = await pool.execute(
      'SELECT id, username, role, created_at FROM users WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    return sendSuccess(res, 201, 'Đăng ký tài khoản thành công', createdUsers[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, 409, 'Username \u0111\u00e3 t\u1ed3n t\u1ea1i');
    }

    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const [users] = await pool.execute(
      'SELECT id, username, password_hash, role FROM users WHERE username = ? LIMIT 1',
      [username]
    );

    if (users.length === 0) {
      return sendError(res, 401, 'Sai tài khoản hoặc mật khẩu');
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return sendError(res, 401, 'Sai tài khoản hoặc mật khẩu');
    }

    const token = generateToken({
      id: user.id,
      username: user.username,
      role: user.role
    });

    return sendSuccess(res, 200, 'Đăng nhập thành công', {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, username, role, created_at FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );

    if (users.length === 0) {
      return sendError(res, 404, 'Không tìm thấy người dùng');
    }

    return sendSuccess(res, 200, 'Lấy thông tin người dùng thành công', users[0]);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile
};
