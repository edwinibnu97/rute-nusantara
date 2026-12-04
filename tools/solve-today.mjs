// Cetak puzzle + rute optimal untuk satu tanggal (default: hari ini, UTC).
// Dipakai buat latihan dan buat rekaman video demo (supaya demo dapat 100/100).
// Usage:
//   node tools/solve-today.mjs            # hari ini
//   node tools/solve-today.mjs 2026-12-09 # tanggal tertentu (YYYY-MM-DD)
import {
  dailyCities,
  optimalRoute,
  routeDistance,
  scoreRoute,
  starsForScore,
  titleForStars,
  todayDateString,
} from '../src/shared/puzzle.ts';

const date = process.argv[2] ?? todayDateString();
const cities = dailyCities(date);
const opt = optimalRoute(cities);
const shown = cities.map((c) => c.id);
const name = (id) => cities.find((c) => c.id === id)?.name ?? id;

console.log(`Rute Nusantara — ${date}`);
console.log(`Kota hari ini: ${cities.map((c) => `${c.name} (${c.island})`).join(', ')}`);
console.log(
  `Rute optimal (${Math.round(opt.distance * 4)} km, 100/100, ${titleForStars(3)}):`
);
console.log(`  ${opt.order.map(name).join(' -> ')}`);
console.log(
  `Urutan tampil apa adanya: ${scoreRoute(routeDistance(cities, shown), opt.distance)}/100`
);
console.log(`Bintang optimal: ${'⭐'.repeat(starsForScore(100))}`);
