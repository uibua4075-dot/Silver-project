// validation.js — Issue #2: Backend Validation for Login
// Run with Node.js: node validation.js

/**
 * Validates login input fields.
 * @param {string} email
 * @param {string} password
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateLogin(email, password) {
  const errors = [];

  // Email validation
  if (!email || typeof email !== 'string') {
    errors.push('Email is required.');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push('Email format is invalid.');
  }

  // Password validation
  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  } else if (password.length > 128) {
    errors.push('Password must not exceed 128 characters.');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates registration input fields.
 * @param {string} username
 * @param {string} email
 * @param {string} password
 * @param {string} confirmPassword
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateRegister(username, email, password, confirmPassword) {
  const errors = [];

  // Username
  if (!username || username.trim().length < 3) {
    errors.push('Username must be at least 3 characters.');
  } else if (/[^a-zA-Z0-9_]/.test(username)) {
    errors.push('Username can only contain letters, numbers, and underscores.');
  }

  // Email
  const emailResult = validateLogin(email, 'dummy123');
  const emailErrors = emailResult.errors.filter(e => e.includes('Email'));
  errors.push(...emailErrors);

  // Password
  if (!password) {
    errors.push('Password is required.');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  } else if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter.');
  } else if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number.');
  }

  // Confirm password
  if (password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  return { valid: errors.length === 0, errors };
}

// ── Quick Tests ──────────────────────────────────────────────────────────────

const tests = [
  { label: 'Valid login',      fn: () => validateLogin('user@example.com', 'secret123') },
  { label: 'Invalid email',    fn: () => validateLogin('not-an-email', 'secret123') },
  { label: 'Short password',   fn: () => validateLogin('user@example.com', '123') },
  { label: 'Valid register',   fn: () => validateRegister('john_doe', 'john@example.com', 'Secure1', 'Secure1') },
  { label: 'Password mismatch',fn: () => validateRegister('jane', 'jane@ex.com', 'Pass123', 'Wrong123') },
];

tests.forEach(({ label, fn }) => {
  const result = fn();
  console.log(`\n[${label}]`);
  console.log('  Valid:', result.valid);
  if (!result.valid) console.log('  Errors:', result.errors);
});

module.exports = { validateLogin, validateRegister }; 
