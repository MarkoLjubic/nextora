# nextora-client

React + Vite frontend za Nextoru. Priča sa API-jem iz [`nextora-server`](../nextora-server).

## Pokretanje

```bash
npm install
npm run dev          # UI na localhost:5173
```

API mora da radi na `localhost:3000` (vidi `nextora-server/README.md`). Sesija je `HttpOnly`
kolačić, pa svaki poziv ide sa `credentials: 'include'` — i zato server mora da pusti baš origin
`http://localhost:5173`, što je njegov `CORS_ORIGIN`.

## Konfiguracija

Podrazumevano se zove `http://localhost:3000/api`. Ako je API negde drugde, kopiraj
`.env.example` u `.env.local` i izmeni `VITE_API_URL`.

## Skripte

| Komanda             | Šta radi                       |
| ------------------- | ------------------------------ |
| `npm run dev`       | dev server sa HMR-om           |
| `npm run build`     | typecheck pa produkcioni build |
| `npm run typecheck` | `tsc -b`                       |
| `npm run lint`      | eslint                         |
| `npm test`          | testovi (vitest)               |
| `npm run format`    | prettier                       |

## Dizajn

`src/styles/nocturne.css` je vendorovan iz izvoza dizajna i ne menja se ručno — tokeni se menjaju u
izvoru pa se fajl prekopira. Sve što aplikacija traži povrh sistema ide u `src/index.css`.
