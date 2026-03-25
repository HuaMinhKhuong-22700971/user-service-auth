const { body } = require('express-validator');

const registerValidator = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username là bắt buộc')
    .isLength({ max: 50 })
    .withMessage('Username không được vượt quá 50 ký tự'),
  body('password')
    .notEmpty()
    .withMessage('Password là bắt buộc')
    .isLength({ min: 6 })
    .withMessage('Password phải có ít nhất 6 ký tự'),
  body('role')
    .optional()
    .isIn(['ADMIN', 'STUDENT'])
    .withMessage('Role chỉ được là ADMIN hoặc STUDENT')
];

const loginValidator = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username là bắt buộc'),
  body('password')
    .notEmpty()
    .withMessage('Password là bắt buộc')
];

module.exports = {
  registerValidator,
  loginValidator
};
