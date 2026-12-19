// Pretvara objavu (s popunjenim autorom i klubom) u oblik iz docs/API.md.
function toPostJSON(post, brojOznaka = 0) {
    const {_id: id, tekst, slika, autor, klub, vrijeme} = post;
    return{
        id,
        tekst,
        slika,
        autor: { id: autor._id, ime: autor.ime },
        klub: { id: klub._id, naziv: klub.naziv },
        vrijeme,
        brojOznaka,
    };
}

// Pretvara komentar (s popunjenim autorom) u oblik za detalj objave.
function toCommentJSON(komentar) {
  const { _id: id, tekst, autor, vrijeme } = komentar;
  return { id, tekst, autor: { id: autor._id, ime: autor.ime }, vrijeme };
}

module.exports = { toPostJSON, toCommentJSON };