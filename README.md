# Studentska društvena mreža — tim Git Blame

UPI projekt. Stack: React + Vite (klijent), Node.js + Express (server), MongoDB + Mongoose (baza).

Specifikacija API-ja: [docs/API.md](docs/API.md)

## Preduvjeti

- Node.js 18+
- MongoDB lokalno (`mongodb://127.0.0.1:27017`) ili Docker: `docker run -d -p 27017:27017 mongo`

## Pokretanje lokalno

```bash
# 1. Server
cd server
cp .env.example .env
npm install
npm run dev       # http://localhost:5000

# 2. Klijent (novi terminal)
cd client
npm install
npm run dev       # http://localhost:5173
```

## Testovi

```bash
cd server
npm test
```

Testovi koriste in-memory MongoDB, pa ne trebaju lokalnu bazu. Pri **prvom** pokretanju skida se MongoDB binarni paket (oko 500 MB), pa budite online i strpljivi.
Ako na Windowsu test javi `EACCES: permission denied` za neki port, jednostavno ponovite `npm test` (sustav je zauzeo nasumično odabrani port).

## Git radni tok

- Svaki zadatak radi se na vlastitoj grani (`broj-opis`, npr. `1-projekt-skeleton`).
- Kod ulazi u `main` samo kroz pull request koji su odobrili ostali članovi tima.
- Nakon mergea: `git checkout main` pa `git pull origin main`.

## Podjela rada (Sprint 1)

| Epic | Nositelj | Sadržaj |
| --- | --- | --- |
| E1 Račun i admin | Mateo | registracija, prijava/odjava, zaštićene rute, admin i klubovi |
| E2 Objave i klubovi | Bepo | objave, feed, detalj, klubovi |
| E3 Interakcije | Petar Frane | komentari, oznaka sviđanja |
