const { validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  return sendError(res, 400, errors.array()[0].msg);
};

module.exports = {
  validateRequest
};
