const { validatePost } = require('../src/validators/posts.validators');

describe('validatePost', () => {
  test('ispravan tekst nema grešku', () => {
    expect(validatePost({ tekst: 'Bok' })).toBeNull();
  });

  test.each(['', '   '])('prazan tekst "%s" se odbija', (tekst) => {
    expect(validatePost({ tekst })).not.toBeNull();
  });

  test('tekst koji nije string se odbija', () => {
    expect(validatePost({ tekst: 123 })).not.toBeNull();
  });

  test('nedostajući tekst se odbija', () => {
    expect(validatePost({})).not.toBeNull();
  });

  test('poziv bez argumenta se odbija', () => {
    expect(validatePost()).not.toBeNull();
  });
});