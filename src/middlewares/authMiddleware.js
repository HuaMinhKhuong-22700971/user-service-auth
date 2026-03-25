const { verifyTokenValue } = require('../utils/jwt');
const { sendError } = require('../utils/response');

const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return sendError(res, 401, 'Thiếu token xác thực');
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return sendError(res, 401, 'Authorization header không đúng định dạng Bearer token');
    }

    const decoded = verifyTokenValue(token);
    req.user = decoded;

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 401, 'Token đã hết hạn');
    }

    if (error.name === 'JsonWebTokenError') {
      return sendError(res, 401, 'Token không hợp lệ');
    }

    return next(error);
  }
};

module.exports = {
  verifyToken
};
