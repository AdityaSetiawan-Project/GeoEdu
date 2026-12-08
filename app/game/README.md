# 🎮 GeoEdu Game Hub - Developer Guide

Selamat datang di panduan teknis pengembangan game GeoEdu. Folder ini berisi 3 mini-game edukasi geospasial yang dibangun dengan Next.js 14.

## Struktur Proyek

- `/app/game/page.tsx`: Halaman utama (Game Hub).
- `/app/game/tebak-provinsi`: Game identifikasi lokasi menggunakan peta Leaflet.
- `/app/game/geoquiz`: Game kuis pilihan ganda dengan sistem timer dan streak.
- `/app/game/cocokkan-istilah`: Game mencocokkan istilah dan definisi dengan sistem grid.

## Alur Logika Utama

### 1. Tebak Provinsi
1. **Peta**: Menggunakan `react-leaflet`. Koordinat ditangkap via `MapClickHandler`.
2. **Perhitungan**: Jarak antara klik user dan pusat provinsi dihitung dengan **Rumus Haversine**.
3. **Skor**: Skor maksimal 1000 per ronde, berkurang linear sesuai jarak km.

### 2. GeoQuiz Challenge
1. **Timer**: 15 detik per soal menggunakan `setInterval` di dalam `useEffect`.
2. **Bonus**: Poin tambahan diberikan berdasarkan sisa waktu dan jumlah benar berurutan (*streak*).
3. **Feedback**: Transisi warna tombol (Hijau/Merah) untuk menunjukkan jawaban yang benar.

### 3. Cocokkan Istilah
1. **Shuffle**: Pasangan istilah & definisi diacak dan disebar dalam grid.
2. **Matching**: User harus mengklik istilah lalu definisi (atau sebaliknya). Jika `pairId` cocok, kartu terkunci sebagai `matched`.
3. **Animasi**: Menggunakan CSS keyframes untuk efek getar (*shake*) jika jawaban salah.

## Cara Menambah Data Game
Seluruh data pertanyaan dan provinsi dikelola di dalam file:
`@/data/gameData.ts`

Anda bisa menambah soal atau provinsi baru di sana tanpa harus mengubah logika kode di masing-masing halaman game.

---
*Dokumentasi ini dibuat untuk membantu tim pengembang memahami arsitektur GeoEdu.*
