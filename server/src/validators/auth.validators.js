const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isBlank(value) {
  return typeof value !== 'string' || value.trim() === '';
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// Vraća poruku greške ili null ako je unos ispravan.
function validateRegistration({ ime, email, lozinka } = {}) {
  if (isBlank(ime) || isBlank(email) || isBlank(lozinka)) {
    return 'Ime, email i lozinka su obavezni.';
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Email nije ispravnog oblika.';
  }
  return null;
}

function validateLogin({ email, lozinka } = {}) {
  if (isBlank(email) || isBlank(lozinka)) {
    return 'Email i lozinka su obavezni.';
  }
  return null;
}

module.exports = { validateRegistration, validateLogin, normalizeEmail };
