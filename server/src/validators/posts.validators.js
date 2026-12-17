// Vraća poruku greške ili null ako je unos ispravan.
function validatePost({ tekst } = {}) {
  if (typeof tekst !== 'string' || tekst.trim() === '') {
    return 'Tekst ne smije biti prazan.';
  }
  return null;
}

module.exports = { validatePost };