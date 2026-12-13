const {
  validateRegistration,
  validateLogin,
  normalizeEmail,
} = require('../src/validators/auth.validators');

describe('validateRegistration', () => {
  const valjan = { ime: 'Mihael', email: 'mihael@upi.hr', lozinka: 'lozinka123' };

  test('ispravan unos nema grešku', () => {
    expect(validateRegistration(valjan)).toBeNull();
  });

  test.each(['ime', 'email', 'lozinka'])('prazno polje %s se odbija', (polje) => {
    expect(validateRegistration({ ...valjan, [polje]: '   ' })).not.toBeNull();
  });

  test('nedostajuće polje se odbija', () => {
    expect(validateRegistration({ ime: 'Mihael' })).not.toBeNull();
  });

  test('bez tijela zahtjeva se odbija', () => {
    expect(validateRegistration()).not.toBeNull();
  });

  test('ne-tekstualna vrijednost se odbija', () => {
    expect(validateRegistration({ ...valjan, lozinka: 12345 })).not.toBeNull();
  });

  test.each(['mihael', 'mihael@', '@upi.hr', 'mihael@upi', 'mi hael@upi.hr'])(
    'neispravan oblik emaila "%s" se odbija',
    (email) => {
      expect(validateRegistration({ ...valjan, email })).not.toBeNull();
    },
  );
});

describe('validateLogin', () => {
  test('ispravan unos nema grešku', () => {
    expect(validateLogin({ email: 'mihael@upi.hr', lozinka: 'x' })).toBeNull();
  });

  test('prazan email ili lozinka se odbija', () => {
    expect(validateLogin({ email: '', lozinka: 'x' })).not.toBeNull();
    expect(validateLogin({ email: 'mihael@upi.hr', lozinka: '' })).not.toBeNull();
  });

  test('bez tijela zahtjeva se odbija', () => {
    expect(validateLogin()).not.toBeNull();
  });
});

describe('normalizeEmail', () => {
  test('uklanja razmake i pretvara u mala slova', () => {
    expect(normalizeEmail('  Mihael@UPI.hr ')).toBe('mihael@upi.hr');
  });
});
