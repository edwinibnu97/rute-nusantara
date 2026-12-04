# Video demo Rute Nusantara — < 1 menit

Target: video demo untuk submission Devpost (Reddit's Game of the Day
Hackathon 2026, deadline **9 Des 2026 09:00 WIB**). Durasi target **~55 detik**.
Rekam APLIKASI ASLI lewat playtest, bukan mockup.

## 1. Siapkan rute optimal hari rekaman

Supaya demo dapat 100/100 ("Kapten Nusantara", 3 bintang), hitung dulu rute
optimal untuk tanggal rekaman (puzzle ganti tiap hari, rollover 07:00 WIB):

```bash
cd ~/workspace/rute-nusantara
node --experimental-strip-types --no-warnings=ExperimentalWarning tools/solve-today.mjs
# atau tanggal tertentu: ... tools/solve-today.mjs 2026-12-09
```

Catat urutan 6 kotanya — itu urutan ketukan saat rekaman.

## 2. Naskah narasi (Bahasa Indonesia, ~55 detik)

> [0:00–0:05] "Rute Nusantara — game harian tebak rute keliling Indonesia,
>   mainnya langsung di Reddit."
>
> [0:05–0:13] "Tiap hari, enam kota muncul di peta. Tugasmu gampang:
>   susun rute terpendek yang mengunjungi semuanya."
>
> [0:13–0:30] "Ketuk kotanya satu-satu — garis rutenya langsung tergambar,
>   dan jarak sementaranya kelihatan. Makin pendek rutenya, makin tinggi skormu."
>
> [0:30–0:42] "Kirim rute, dan server langsung menghitung skormu lawan rute
>   optimal. Seratus dari seratus — Kapten Nusantara!"
>
> [0:42–0:55] "Hasilnya bisa disalin ke komentar, streak harianmu tersimpan,
>   dan besok ada peta baru. Rute Nusantara — main tiap hari
>   di r/rute_nusantara_dev."

Suara: rekam suara sendiri (paling aman untuk juri) ATAU TTS Indonesia.
Jangan pakai musik ber-copyright.

## 3. Langkah rekaman layar

1. HP user, Chrome → buka
   `https://www.reddit.com/r/rute_nusantara_dev/?playtest=rute-nusantara`
   lalu refresh (pastikan versi terbaru sudah termuat).
2. Nyalakan perekam layar HP (mode portrait, suara mikrofon MATI kalau
   narasi direkam terpisah).
3. Shot 1 (0–5 dtk): splash screen "Rute Nusantara" — ketuk "Main sekarang".
4. Shot 2 (5–30 dtk): ketuk 6 kota SESUAI urutan optimal dari langkah 1,
   pelan-pelan supaya garis rute + angka jarak sementara kelihatan.
5. Shot 3 (30–42 dtk): ketuk "Kirim rute" → kartu hasil 100/100 + 3 bintang
   + streak. Tahan 3 detik supaya kebaca.
6. Shot 4 (42–55 dtk): ketuk "Salin hasil ke komentar" (toast muncul) →
   akhiri di kartu hasil.
7. Stop rekam. Gabungkan video + narasi (CapCut atau sejenisnya),
   tambahkan teks akhir: "Rute Nusantara — r/rute_nusantara_dev".
   Upload ke YouTube (Public/Unlisted), tautkan di Devpost.

## 4. Yang harus kelihatan di video

- [ ] Peta + 6 kota hari itu
- [ ] Garis rute tergambar saat mengetuk
- [ ] Jarak sementara (km) berubah saat rute disusun
- [ ] Kartu hasil: skor 100/100, ⭐⭐⭐, "Kapten Nusantara", streak
- [ ] Tombol "Salin hasil ke komentar"

## 5. Catatan

- JANGAN publish app ke Reddit sebelum hackathon selesai (playtest saja).
- Kalau saat rekaman muncul kota Jakarta/Yogyakarta/Surabaya bersamaan,
  labelnya sudah diperbaiki (tidak tumpang tindih) sejak v0.0.2.82.
- Kalau playtest tidak termuat / versi lama: refresh halaman; kalau server
  playtest mati, jalankan ulang dari VM:
  `cd ~/workspace/rute-nusantara && NODE_OPTIONS=--dns-result-order=ipv4first nohup npm run dev >> playtest.log 2>&1 &`
  (log: `playtest.log`; Reddit memblokir IPv6 VM — wajib IPv4).
