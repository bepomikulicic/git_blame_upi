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

module.exports = { toPostJSON };