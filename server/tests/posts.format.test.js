const { toPostJSON, toCommentJSON } = require('../src/utils/posts.format');

const objava = {
  _id: 'p1',
  tekst: 'Bok',
  slika: null,
  autor: { _id: 'u1', ime: 'Mihael', email: 'mihael@upi.hr', lozinkaHash: 'tajna' },
  klub: { _id: 'k1', naziv: 'IT' },
  vrijeme: new Date('2026-12-17'),
};

describe('toPostJSON', () => {
  test('vraća oblik iz API ugovora', () => {
    expect(toPostJSON(objava)).toEqual({
      id: 'p1',
      tekst: 'Bok',
      slika: null,
      autor: { id: 'u1', ime: 'Mihael' },
      klub: { id: 'k1', naziv: 'IT' },
      vrijeme: objava.vrijeme,
      brojOznaka: 0,
    });
  });

  test('ne otkriva email ni hash lozinke autora', () => {
    const { autor } = toPostJSON(objava);
    expect(autor).not.toHaveProperty('email');
    expect(autor).not.toHaveProperty('lozinkaHash');
  });

  test('prenosi zadani broj oznaka', () => {
    expect(toPostJSON(objava, 3).brojOznaka).toBe(3);
  });
});

describe('toCommentJSON', () => {
  const komentar = {
    _id: 'c1',
    tekst: 'Dolazim!',
    autor: objava.autor,
    objava: 'p1',
    vrijeme: new Date('2026-12-19'),
  };

  test('vraća samo dogovorena polja', () => {
    expect(toCommentJSON(komentar)).toEqual({
      id: 'c1',
      tekst: 'Dolazim!',
      autor: { id: 'u1', ime: 'Mihael' },
      vrijeme: komentar.vrijeme,
    });
  });
});