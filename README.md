# Rute Nusantara — Daily Island Hop

Game harian untuk **Reddit's Game of the Day Hackathon 2026**
(Devpost: https://redditgameofday2026.devpost.com/ — deadline 9 Des 2026 09:00 WIB).

## Konsep

Tiap hari, 6 kota di Indonesia muncul di peta. Pemain mengetuk kota-kota itu
satu per satu untuk menyusun **rute terpendek** yang mengunjungi semuanya.
Skor = seberapa dekat rutenya dengan rute optimal (dihitung server dengan
brute-force TSP atas 6 node = 720 permutasi). Satu puzzle per hari, sama
untuk semua pemain (seed = tanggal UTC). Streak harian + statistik komunitas
per post disimpan di Redis Devvit.

Kenapa konsep ini: bukan trivia, bukan klon game populer, bukan space
shooter / platformer — melainkan puzzle logika orisinal bertema Indonesia,
dengan konten harian yang terkalibrasi (selalu ada solusi optimal yang
terbukti), dan "Reddit-y" lewat streak, hasil yang bisa dibagikan ke komentar,
dan papan skor komunitas per post.

## Stack

Devvit Web — React 19 + Tailwind 4 + Vite + Hono + Redis (`@devvit/web` 0.15.4).
Node >= 22 (lokal teruji di Node 24).

## Jalankan (lokal, tanpa akun Reddit)

```bash
npm install
npm run test:unit   # logika puzzle murni (seed, optimal, skor) — tanpa Devvit
npm run build       # vite build client + server
```

## Jalankan di Reddit (butuh login — LANGKAH BROWSER, lihat PLAN.md)

```bash
npm run login      # sekali saja — buka browser, OAuth Reddit
npm run dev        # devvit playtest → subreddit r/rute-nusantara_dev
npm run deploy     # devvit upload (PRIVATE — jangan publish sebelum hackathon selesai)
```

## Struktur

- `src/shared/puzzle.ts` — logika murni: seed harian, pemilihan 6 kota,
  jarak, rute optimal (brute force), skor, teks berbagi. Bisa dites tanpa Devvit.
- `src/shared/api.ts` — tipe request/response client <-> server.
- `src/server/` — Hono: `GET /api/init` (puzzle hari ini + streak +
  statistik komunitas), `POST /api/submit` (validasi rute server-side,
  update streak + papan skor), menu "Create a new post".
- `src/client/` — React: `splash.tsx` (inline view) + `game.tsx`
  (expanded view: peta SVG, tap-untuk-rute, kartu hasil, bagikan).
