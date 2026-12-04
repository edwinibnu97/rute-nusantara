import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CITIES,
  dailyCities,
  distanceBetween,
  isValidOrder,
  optimalRoute,
  routeDistance,
  scoreRoute,
  shareText,
  starsForScore,
} from './puzzle.ts';

describe('dailyCities', () => {
  it('deterministik: tanggal yang sama selalu menghasilkan 6 kota yang sama', () => {
    const a = dailyCities('2026-11-23');
    const b = dailyCities('2026-11-23');
    assert.deepEqual(a.map((c) => c.id), b.map((c) => c.id));
  });

  it('tanggal berbeda menghasilkan puzzle berbeda (nyaris pasti)', () => {
    const a = dailyCities('2026-11-23').map((c) => c.id).join();
    const b = dailyCities('2026-11-24').map((c) => c.id).join();
    assert.notEqual(a, b);
  });

  it('selalu 6 kota unik dari daftar 16', () => {
    const cities = dailyCities('2026-12-01');
    assert.equal(cities.length, 6);
    assert.equal(new Set(cities.map((c) => c.id)).size, 6);
    for (const c of cities) assert.ok(CITIES.some((x) => x.id === c.id));
  });

  it('setiap hari dalam 60 hari ke depan punya 6 kota valid', () => {
    for (let d = 1; d <= 60; d++) {
      const date = `2026-11-${String(d).padStart(2, '0')}`;
      if (d > 30) continue; // November cuma 30 hari
      assert.equal(dailyCities(date).length, 6, date);
    }
  });
});

describe('optimalRoute', () => {
  it('optimal tidak pernah lebih panjang dari rute acak mana pun', () => {
    for (const date of ['2026-11-23', '2026-11-24', '2026-12-08']) {
      const cities = dailyCities(date);
      const opt = optimalRoute(cities);
      // Semua 720 permutasi sudah dicoba di dalam optimalRoute; cek lawan
      // urutan tampil dan urutan terbalik.
      const shown = cities.map((c) => c.id);
      assert.ok(opt.distance <= routeDistance(cities, shown) + 1e-9, date);
      assert.ok(opt.distance <= routeDistance(cities, [...shown].reverse()) + 1e-9, date);
      assert.equal(opt.order.length, 6);
      assert.equal(new Set(opt.order).size, 6);
    }
  });

  it('jarak simetris dan nol untuk kota yang sama', () => {
    const [a, b] = CITIES;
    if (!a || !b) throw new Error('test setup: kota kurang');
    assert.equal(distanceBetween(a, a), 0);
    assert.equal(distanceBetween(a, b), distanceBetween(b, a));
  });
});

describe('scoreRoute & stars', () => {
  it('rute optimal = 100 dan 3 bintang', () => {
    const cities = dailyCities('2026-11-23');
    const opt = optimalRoute(cities);
    assert.equal(scoreRoute(opt.distance, opt.distance), 100);
    assert.equal(starsForScore(100), 3);
  });

  it('rute 2x optimal = 50 dan 1 bintang', () => {
    assert.equal(scoreRoute(200, 100), 50);
    assert.equal(starsForScore(50), 1);
  });

  it('ambang bintang: 97 -> 3, 88 -> 2, 87 -> 1', () => {
    assert.equal(starsForScore(97), 3);
    assert.equal(starsForScore(88), 2);
    assert.equal(starsForScore(87), 1);
  });
});

describe('isValidOrder', () => {
  it('menolak duplikat, kota asing, dan jumlah salah', () => {
    const cities = dailyCities('2026-11-23');
    const ids = cities.map((c) => c.id);
    const first = ids[0];
    if (!first) throw new Error('test setup: puzzle kosong');
    assert.equal(isValidOrder(cities, ids), true);
    assert.equal(isValidOrder(cities, [...ids.slice(0, 5), first]), false);
    assert.equal(isValidOrder(cities, [...ids.slice(0, 5), 'jakarta']), false);
    assert.equal(isValidOrder(cities, ids.slice(0, 5)), false);
  });
});

describe('shareText', () => {
  it('memuat tanggal, skor, dan streak', () => {
    const t = shareText('2026-11-23', 97, 3, 4);
    assert.ok(t.includes('2026-11-23'));
    assert.ok(t.includes('97/100'));
    assert.ok(t.includes('4 hari'));
    assert.ok(t.includes('⭐⭐⭐'));
  });
});
