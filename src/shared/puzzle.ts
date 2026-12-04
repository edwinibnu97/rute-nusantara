// Logika murni Rute Nusantara — tanpa dependensi Devvit, bisa dites dengan
// `node --test`. Satu puzzle per hari, sama untuk semua pemain.

export type City = {
  id: string;
  name: string;
  island: string;
  /** Koordinat peta 0..1000 x 0..600 (proyeksi kasar kepulauan Indonesia). */
  x: number;
  y: number;
};

export const CITIES: City[] = [
  { id: 'aceh', name: 'Banda Aceh', island: 'Sumatra', x: 55, y: 95 },
  { id: 'medan', name: 'Medan', island: 'Sumatra', x: 135, y: 160 },
  { id: 'batam', name: 'Batam', island: 'Sumatra', x: 175, y: 215 },
  { id: 'palembang', name: 'Palembang', island: 'Sumatra', x: 225, y: 305 },
  { id: 'jakarta', name: 'Jakarta', island: 'Jawa', x: 255, y: 385 },
  { id: 'yogya', name: 'Yogyakarta', island: 'Jawa', x: 295, y: 400 },
  { id: 'surabaya', name: 'Surabaya', island: 'Jawa', x: 335, y: 405 },
  { id: 'denpasar', name: 'Denpasar', island: 'Bali', x: 405, y: 425 },
  { id: 'kupang', name: 'Kupang', island: 'NTT', x: 565, y: 440 },
  { id: 'pontianak', name: 'Pontianak', island: 'Kalimantan', x: 285, y: 245 },
  { id: 'balikpapan', name: 'Balikpapan', island: 'Kalimantan', x: 435, y: 235 },
  { id: 'makassar', name: 'Makassar', island: 'Sulawesi', x: 485, y: 305 },
  { id: 'manado', name: 'Manado', island: 'Sulawesi', x: 565, y: 175 },
  { id: 'ambon', name: 'Ambon', island: 'Maluku', x: 655, y: 305 },
  { id: 'sorong', name: 'Sorong', island: 'Papua', x: 725, y: 255 },
  { id: 'jayapura', name: 'Jayapura', island: 'Papua', x: 855, y: 285 },
];

export const PUZZLE_SIZE = 6;
/** 1 unit peta = 4 km (label "jarak peta", bukan jarak jalan sebenarnya). */
export const KM_PER_UNIT = 4;

/** Tanggal puzzle hari ini (UTC — sama untuk semua pemain di seluruh dunia). */
export const todayDateString = (now = new Date()): string =>
  now.toISOString().slice(0, 10);

/** Tanggal kemarin (UTC), untuk hitung streak. */
export const yesterdayDateString = (now = new Date()): string => {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

const hashSeed = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** PRNG deterministik (mulberry32) — puzzle yang sama untuk seed yang sama. */
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** 6 kota hari ini, dipilih dari seed tanggal. Deterministik. */
export const dailyCities = (dateString: string): City[] => {
  const rand = mulberry32(hashSeed(`rute-nusantara:${dateString}`));
  const pool = [...CITIES];
  const picked: City[] = [];
  while (picked.length < PUZZLE_SIZE && pool.length > 0) {
    const i = Math.floor(rand() * pool.length);
    const city = pool.splice(i, 1)[0];
    if (city) picked.push(city);
  }
  // Urutan tampil diacak juga (bukan urutan jawaban).
  return picked;
};

export const distanceBetween = (a: City, b: City): number =>
  Math.hypot(a.x - b.x, a.y - b.y);

/** Total jarak rute (urutan id kota), dalam unit peta. */
export const routeDistance = (cities: City[], order: string[]): number => {
  let total = 0;
  for (let i = 1; i < order.length; i++) {
    const a = cities.find((c) => c.id === order[i - 1]);
    const b = cities.find((c) => c.id === order[i]);
    if (!a || !b) return Number.NaN;
    total += distanceBetween(a, b);
  }
  return total;
};

/** Rute optimal (brute force semua permutasi — 6! = 720, sepele). */
export const optimalRoute = (cities: City[]): { order: string[]; distance: number } => {
  const ids = cities.map((c) => c.id);
  let best: string[] | null = null;
  let bestDist = Number.POSITIVE_INFINITY;

  const permute = (arr: string[], start: number) => {
    if (start === arr.length - 1) {
      const d = routeDistance(cities, arr);
      if (d < bestDist) {
        bestDist = d;
        best = [...arr];
      }
      return;
    }
    for (let i = start; i < arr.length; i++) {
      const a = arr[start];
      const b = arr[i];
      if (a === undefined || b === undefined) continue;
      arr[start] = b;
      arr[i] = a;
      permute(arr, start + 1);
      arr[start] = a;
      arr[i] = b;
    }
  };

  permute([...ids], 0);
  return { order: best ?? ids, distance: bestDist };
};

/** Skor 0..100: seberapa dekat rute pemain dengan optimal. */
export const scoreRoute = (playerDistance: number, optimalDistance: number): number => {
  if (playerDistance <= 0 || optimalDistance <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((optimalDistance / playerDistance) * 100)));
};

export const starsForScore = (score: number): 1 | 2 | 3 =>
  score >= 97 ? 3 : score >= 88 ? 2 : 1;

export const titleForStars = (stars: 1 | 2 | 3): string =>
  stars === 3 ? 'Kapten Nusantara' : stars === 2 ? 'Nahoda Andal' : 'Penjelajah';

/** Teks hasil ala Wordle — untuk ditempel ke komentar Reddit. */
export const shareText = (dateString: string, score: number, stars: 1 | 2 | 3, streak: number): string => {
  const starRow = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  return (
    `🗺️ Rute Nusantara — ${dateString}\n` +
    `${starRow}  ${score}/100\n` +
    `🔥 Streak: ${streak} hari\n` +
    `Main di r/rute-nusantara_dev`
  );
};

/** Validasi urutan kiriman pemain: tepat 6 id unik dari puzzle hari ini. */
export const isValidOrder = (cities: City[], order: string[]): boolean => {
  if (order.length !== cities.length) return false;
  const ids = new Set(cities.map((c) => c.id));
  return new Set(order).size === order.length && order.every((id) => ids.has(id));
};
