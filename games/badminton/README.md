# Dulinan Badminton

Prototipe ganda untuk satu layar PC WebGL 2 dan empat browser HP.
Jalankan dari folder ini dengan Node.js 24 dan npm. Situs Dulinan statis
tidak menjalankan server ruang. Server Node juga dapat menyajikan game di root.

## Produksi

GitHub Pages menerbitkan akar main. Jalankan npm ci dan npm run build
setiap kali mengubah klien, lalu commit play.js bersama sumbernya.
Buka https://dulinan.space/games/badminton/ untuk PC dan QR.

Arahkan DNS ws.dulinan.space ke host Node 24. Jalankan npm ci lalu
npm start dari games/badminton dengan satu proses (ruang disimpan di RAM).
Teruskan HTTPS port 443 dengan sertifikat valid dan WebSocket Upgrade
di / beserta query string ke HTTP port 8080 atau PORT yang dikonfigurasi.
Jika nama host berubah, sesuaikan links.js dan build ulang.
Setelah deploy, jalankan TEST_WSS=wss://ws.dulinan.space/ npm test
untuk menguji ruang sementara, empat kontroler, reli dan skor.

## Lokal

```sh
npm ci
npm run build
npm test
TLS_CERT=/path/fullchain.pem TLS_KEY=/path/key.pem npm start
```

1. Gunakan sertifikat yang dipercaya semua perangkat dan cocok dengan nama host.
   Buka misalnya `https://main.example.org:8080/` di PC dengan alamat yang bisa
   dijangkau HP. Hindari localhost karena QR memakai alamat PC persis.
   Alternatif untuk tombol saja, jalankan `npm start` dan buka alamat HTTP LAN.
2. Pindai QR yang sama dari empat HP. Dua pertama tim Biru di dekat kamera,
   sisanya Jingga di seberang. Nomor 1 di kiri layar dan 2 di kanan.
3. Ketuk Kalibrasi sensor, izinkan gerak dan tahan HP tegak selama 24 sampel.
   Gunakan ayunan kecil dengan pegangan aman. Putar pergelangan naik (lob),
   turun cepat (smash), samping (drive) atau lembut (drop). Tombol bisa
   dipakai jika sensor tidak tersedia. Kalibrasi ulang jika posisi berubah.
4. Ikuti giliran di HP dan cincin hijau pada PC. Pemain bergerak otomatis.
   Satu poin per kok jatuh, tim pemenang servis berikutnya. Skor tanpa batas.
   Jika HP keluar, pindai lagi untuk mengisi kursi kosong. Memuat ulang PC
   membuat ruang baru. Gunakan jaringan tepercaya, siapa pun pemegang QR
   dapat mengisi kursi kosong.

## Audit sumber dan atribusi

[Capsule Badminton oleh mahjerion](https://github.com/mahjerion/Capsule-Badminton/tree/474244be46655bc77d966d1d3bfa0e5a41e3ec44)
menyebut Unity 2019.2.9f1 di README. Inspeksi statis tanpa menjalankan Unity.

- LICENSE MIT © 2021 mahjerion disertakan utuh di [Capsule-MIT.txt](Capsule-MIT.txt).
  Acuan kode dalam Assets/Scripts/Doubles Scripts/DubP1Move.cs menghitung
  kecepatan dari jarak, sudut dan gravitasi lalu mengatur Rigidbody kok.
  game.js mengadaptasi balistik itu dengan menentukan waktu terbang per
  pukulan, interpolasi horizontal dan percepatan vertikal −9,8 m/s².
  Waktu ditambah bila perlu agar kok melewati net. Sasaran bergantian
  antarpasangan. Ini penyederhanaan arcade tanpa hambatan udara atau fault keluar.
- Menu Scripts/MainMenu.cs pada PlayDoublesGame menonaktifkan bot P3
  dan BotMovement. DubP1Move sampai DubP4Move menyediakan indeks Rewired
  0–3 pada jalur itu (P3 beralih ke 1 saat melawan bot). Ada dukungan
  kode empat manusia lokal. README mencantumkan online sebagai rencana.
  Ruang WebSocket, QR, kontrol gerak dan model 3D dibuat untuk Dulinan.
- Izin redistribusi Audio, Materials, Prefabs dan Animations tidak dipastikan
  per aset. Rewired, Photon, Easy Save, GoogleMobileAds dan PlayServicesResolver
  perlu pemeriksaan lisensi masing-masing. Rewired/Documentation/licences.txt
  membahas pustaka pihak ketiga. Tidak ada aset, plugin atau biner Unity yang
  diambil. JavaScript dan Three.js mengikuti situs web tanpa runtime Unity.

## Cakupan verifikasi

Tes Node memakai sampel sensor sintetis, simulasi lintasan, dan soket jaringan
loopback untuk PC serta empat kontroler. Tes memeriksa kursi kelima ditolak,
jeda dan sambung ulang, empat pukulan lalu skor 0–1 dan servis Jingga.
Untuk mengulang lewat TLS, set TEST_CERT, TEST_KEY dan NODE_EXTRA_CA_CERTS
dengan sertifikat untuk 127.0.0.1, kunci dan CA tepercaya saat menjalankan tes.

Uji fisik tersisa meliputi tampilan kamera WebGL, pemindaian QR, izin iOS
dan Android, arah serta ambang ayunan, dan latensi Wi-Fi empat HP.

## Ganda 7 poin

Saat koneksi awal PC ke ws.dulinan.space gagal, halaman mencoba relay
Badminton organisasi di badminton-dulinanspace.fural.space. Parameter
relay=1 di QR menjaga keempat HP tetap di server yang sama. Bila HP
terputus, muat ulang tautannya untuk mengambil kursi kosong. Permainan
berhenti sementara sampai keempat kursi terisi.

Klien mengakhiri pertandingan di 7 poin. Pilih Main lagi di PC dan pindai
QR baru di setiap HP. Server lama tetap bisa digunakan tanpa perubahan
protokol. Uji relay dengan
`TEST_WSS=wss://badminton-dulinanspace.fural.space/ npm test`.
