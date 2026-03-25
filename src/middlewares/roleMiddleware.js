const { sendError } = require('../utils/response');

const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Chưa xác thực người dùng');
    }

    if (req.user.role !== role) {
      return sendError(res, 401, 'Bạn không có quyền truy cập tài nguyên này');
    }

    return next();
  };
};

module.exports = {
  requireRole
};
