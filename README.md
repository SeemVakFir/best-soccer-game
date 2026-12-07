## Badges

[![make.fun bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/SeemVakFir/best-soccer-game/rank.svg)

![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/SeemVakFir/best-soccer-game/reward.svg)

[View the bounty on make.fun](https://make.fun/bounty/best-soccer-game-20261207-1600)

# Derby Warung Kopi

Futsal kampung 5 lawan 5 di lapangan pinggir warung. **Warung Senja** (merah) vs **Gang Bakso** (biru), 2 menit, wasitnya Pak RT, penontonnya satu RT, kucing orennya satu.

## Main

Buka `game/index.html` di desktop Chrome (atau sajikan folder `game/` dari server statis apa pun). Tidak butuh jaringan — semua file lokal.

- **WASD / panah** — gerak
- **Shift** — sprint (pakai stamina, ada bar di bawah pemain)
- **Spasi** — oper ke rekan setim
- **X / Enter** — tembak ke gawang (bola naik, lalu jatuh lagi)
- **Klik mouse** — oper ke titik yang diklik (klik dekat gawang = tembak)
- **R** — main lagi setelah full time
- **M** — suara on/off

Kamu mengontrol pemain Warung Senja yang paling dekat dengan bola (lingkaran putih + panah kuning). Operan diteruskan ke rekan yang dituju, kontrol ikut pindah ke penerima.

## Isi gamenya

- Lapangan futsal lengkap: garis, lingkaran tengah, kotak penalti, dua gawang dengan jaring
- Dua tim 5 pemain (kiper + 2 bek + 2 penyerang), nama-nama kampung: Ocid, Udin, Slamet, Bambang, Joko vs Rojak, Mamat, Dul, Asep, Entong
- Papan skor + jam pertandingan (02:00) di atas layar; pertandingan bisa selesai — full time, ada pemenang, lalu bisa main lagi
- Passing, pressing, shooting, stamina: AI lawan menekan pembawa bola, rekan setim membuka ruang, kiper mengikuti bola
- Suasana kampung: penonton di pinggir lapangan yang melompat saat gol, warung es teh 5 ribu, gerobak bakso, lampu tumblr, Mpus si kucing oren di pojok lapangan, dan ticker komentar "Warung FM"
- Suara disintesis WebAudio (tendangan, peluit, sorakan) — tanpa file audio

## Struktur kode (`game/src/`)

- `config.js` — semua konstanta: ukuran lapangan, aturan, tim, komentar
- `teams.js` — susunan tim dan formasi kick-off
- `physics.js` — gerak bola, tendangan, pantulan, gol
- `ai.js` — pressing, marking, kiper, keputusan oper/tembak AI
- `input.js` — keyboard + mouse
- `audio.js` — efek suara WebAudio
- `pitch.js` — gambar lapangan, gawang, penonton, warung, kucing
- `shots.js` — adegan beku untuk screenshot (kick-off, open play, gol, full time)
- `game.js` — state pertandingan, papan skor, jam, gol, restart
- `main.js` — bootstrap dan game loop

## Lisensi

MIT — lihat `LICENSE`.
