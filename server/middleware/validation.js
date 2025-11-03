const { body, validationResult } = require('express-validator');

const validateRegistration = [
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2-50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2-50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must be at least 8 characters with uppercase, lowercase, number, and special character'),
  body('phone')
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  body('ssn')
    .matches(/^\d{3}-?\d{2}-?\d{4}$/)
    .withMessage('Please provide a valid SSN format'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Please provide a valid date of birth'),
  body('address.street')
    .notEmpty()
    .withMessage('Street address is required'),
  body('address.city')
    .notEmpty()
    .withMessage('City is required'),
  body('address.state')
    .isLength({ min: 2, max: 2 })
    .withMessage('State must be 2 characters'),
  body('address.zipCode')
    .matches(/^\d{5}(-\d{4})?$/)
    .withMessage('Please provide a valid ZIP code'),
  body('employmentStatus')
    .isIn(['employed', 'self_employed', 'unemployed', 'retired', 'student'])
    .withMessage('Invalid employment status'),
  body('annualIncome')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Annual income must be a positive number')
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const validateLoanApplication = [
  body('loanType')
    .isIn(['personal', 'auto', 'home', 'business', 'student'])
    .withMessage('Invalid loan type'),
  body('requestedAmount')
    .isFloat({ min: 1000, max: 1000000 })
    .withMessage('Requested amount must be between $1,000 and $1,000,000'),
  body('loanPurpose')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Loan purpose must be between 10-500 characters'),
  body('termMonths')
    .optional()
    .isInt({ min: 6, max: 360 })
    .withMessage('Loan term must be between 6-360 months')
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateLoanApplication,
  handleValidationErrors
};