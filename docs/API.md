# API ugovor — Studentska društvena mreža

Baza URL (dev): `http://localhost:5000/api`

Autentikacija preko sesijskog kolačića (`express-session`). Klijent mora slati
zahtjeve s `credentials: 'include'` (axios: `withCredentials: true`).

Svi odgovori su JSON. Greške imaju oblik: `{ "error": "poruka" }`.

## Autentikacija (E1 — Mateo)

| Metoda | Ruta | Tijelo | Odgovor | Napomena |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | `{ ime, email, lozinka }` | 201 `{ user }` | 400 ako polja fale ili email nije ispravan; 409 ako email već postoji (US1) |
| POST | `/auth/login` | `{ email, lozinka }` | 200 `{ user }` | 400 ako polja fale; 401 ako su podaci krivi (US2) |
| POST | `/auth/logout` | — | 200 `{ ok: true }` | briše sesiju (US2); 401 ako nije prijavljen |
| GET | `/auth/me` | — | 200 `{ user }` / 401 | trenutno prijavljeni korisnik |

`user` oblik: `{ id, ime, email, uloga, opis }` (nikad `lozinkaHash`).

## Klubovi (E1 — admin dio; E2 — čitanje)

| Metoda | Ruta | Tijelo | Odgovor | Napomena |
| --- | --- | --- | --- | --- |
| GET | `/clubs` | — | 200 `[club]` | auth obavezan (401), svi klubovi po nazivu (US7); `club` oblik: `{ id, naziv }` |
| POST | `/clubs` | `{ naziv }` | 201 `{ club }` | samo admin, inače 403 (US8); 400 za prazan naziv, 409 za duplikat naziva (velika i mala slova se ne razlikuju) |
| PUT | `/clubs/:id` | `{ naziv }` | 200 `{ club }` | samo admin, preimenuje (US8); 400 za "Opće", 409 za duplikat naziva |
| DELETE | `/clubs/:id` | — | 200 `{ ok: true }` | samo admin; 400 ako klub ima objave ili je "Opće" (US8) |

## Objave (E2 — Bepo)

Sve rute traže prijavu (401): US4 i US7 govore o prijavljenom studentu.

| Metoda | Ruta | Tijelo | Odgovor | Napomena |
| --- | --- | --- | --- | --- |
| GET | `/posts?klub=:clubId` | — | 200 `[post]` | najnovije prve; filtrira po klubu ako je naveden (US4, US7) |
| GET | `/posts/:id` | — | 200 `{ post, komentari }` | detalj s komentarima (US4) |
| POST | `/posts` | `{ tekst, slika?, klub? }` | 201 `{ post }` | auth obavezan (401); prazan tekst → 400; bez `klub` ide u "Opće" (US3, US7) |

`post` oblik: `{ id, tekst, slika, autor: { id, ime }, klub: { id, naziv }, vrijeme, brojOznaka }`

`comment` oblik: `{ id, tekst, autor: { id, ime }, vrijeme }`. Komentari u detalju idu od najstarijeg.

Nepostojeći ili nevaljan klub (`POST /posts`, `?klub=`) vraća 404.

## Komentari i sviđanja (E3 — Petar Frane)

| Metoda | Ruta | Tijelo | Odgovor | Napomena |
| --- | --- | --- | --- | --- |
| POST | `/posts/:id/comments` | `{ tekst }` | 201 `{ comment }` | auth obavezan; prazan tekst → 400 (US5) |
| POST | `/posts/:id/like` | — | 200 `{ brojOznaka }` | auth obavezan (401); ponovna oznaka ne mijenja broj — AC2 (US6) |
| DELETE | `/posts/:id/like` | — | 200 `{ brojOznaka }` | auth obavezan; povlači oznaku — AC3 (US6) |

## Statusni kodovi

- `400` — nevaljan unos (npr. prazan tekst ili neispravan JSON)
- `401` — nije prijavljen
- `403` — prijavljen, ali nema ovlasti (nije admin)
- `404` — resurs ne postoji (ili nevaljan id)
- `409` — konflikt (email već postoji)
