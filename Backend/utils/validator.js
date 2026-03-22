const validator = require('validator');

// Validate email format
function isValidEmail(email) {
  return validator.isEmail(email);
}

// Validate phone number (Nigerian format by default)
function isValidPhoneNumber(phone_no) {
  // Nigerian format: starts with +234 or 0, followed by 10 digits
  return /^(\+234|0)[789][01]\d{8}$/.test(phone_no);
}

// Validate password strength (optional)
function isStrongPassword(password) {
  return validator.isStrongPassword(password, {
    minLength: 6,
    minLowercase: 1,
    minUppercase: 0,
    minNumbers: 1,
    minSymbols: 0
  });
}

module.exports = {
  isValidEmail,
  isValidPhoneNumber,
  isStrongPassword,
};
