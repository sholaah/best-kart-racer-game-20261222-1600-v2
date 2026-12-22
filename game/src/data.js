// BECAK MIRING — roster, items, tracks and feats. Every count the cover
// prints is computed from these tables, never typed by hand.
export const DRIVERS = [
  { name: 'Pak Wiryo', home: 'Malioboro', legs: 9, nerve: 7, color: '#e63b2e', canopy: '#ffd23f' },
  { name: 'Mas Darto', home: 'Beringharjo', legs: 8, nerve: 9, color: '#1d7a8c', canopy: '#f4f1de' },
  { name: 'Pak Slamet', home: 'Kotagede', legs: 7, nerve: 8, color: '#2a9d4a', canopy: '#ffe66d' },
  { name: 'Mbah Karto', home: 'Alun-Alun Kidul', legs: 6, nerve: 10, color: '#7b2d8b', canopy: '#ffb3c1' },
  { name: 'Mas Bimo', home: 'Tugu Jogja', legs: 10, nerve: 6, color: '#f4842c', canopy: '#1d3557' },
  { name: 'Pak Jumadi', home: 'Prawirotaman', legs: 8, nerve: 7, color: '#264653', canopy: '#e9c46a' },
  { name: 'Mas Rudi', home: 'Kaliurang', legs: 9, nerve: 8, color: '#c9184a', canopy: '#ffffff' },
  { name: 'Pak Tarno', home: 'Imogiri', legs: 7, nerve: 9, color: '#386641', canopy: '#f2e8cf' },
  { name: 'Mas Eko', home: 'Gamping', legs: 10, nerve: 5, color: '#4361ee', canopy: '#ffd60a' },
  { name: 'Pak Bejo', home: 'Sleman', legs: 8, nerve: 8, color: '#9d4edd', canopy: '#caf0f8' },
  { name: 'Mas Fajar', home: 'Bantul', legs: 9, nerve: 7, color: '#ee6c4d', canopy: '#293241' },
  { name: 'Pak Giman', home: 'Wates', legs: 6, nerve: 10, color: '#606c38', canopy: '#dda15e' },
];

// weight kg drives handling: heavy = stable, slow to lean, hard to tip.
// light = nimble, fast lean, tips over if you lean greedy at speed.
export const PASSENGERS = [
  { name: 'Bu Painem + belanjaan', kg: 118, kind: 'ibu', note: 'stabil kayak batu' },
  { name: 'Dek Laras (7 th)', kg: 24, kind: 'anak', note: 'lincah, gampang miring' },
  { name: 'Pak Haji + galon', kg: 96, kind: 'bapak', note: 'momentum besar' },
  { name: 'Mbak Sari + koper', kg: 74, kind: 'mbak', note: 'seimbang' },
  { name: 'Mas Galih atlet', kg: 68, kind: 'mas', note: 'lean agresif' },
  { name: 'Bu Tini + sayur 3 keranjang', kg: 131, kind: 'ibu', note: 'tank pasar' },
  { name: 'Dek Bima (9 th)', kg: 31, kind: 'anak', note: 'drift mania' },
  { name: 'Simbah Putri', kg: 52, kind: 'simbah', note: 'tenang, presisi' },
  { name: 'Pak RT + sound system', kg: 109, kind: 'bapak', note: 'berat tapi galak' },
  { name: 'Mbak Dewi + gitar', kg: 58, kind: 'mbak', note: 'ritmis' },
  { name: 'Mas Yoga kurir paket', kg: 83, kind: 'mas', note: 'paket ikut miring' },
  { name: 'Bu Ratna + 2 anak', kg: 104, kind: 'ibu', note: 'ramai, stabil' },
  { name: 'Dek Putri (6 th)', kg: 21, kind: 'anak', note: 'paling ringan' },
  { name: 'Pak Lurah', kg: 91, kind: 'bapak', note: 'berwibawa, lambat' },
  { name: 'Mbak Ayu fotografer', kg: 55, kind: 'mbak', note: 'lean halus' },
  { name: 'Mas Dimas + ban serep', kg: 79, kind: 'mas', note: 'anti bocor' },
  { name: 'Bu Warti + jamu segendong', kg: 88, kind: 'ibu', note: 'jamu = stamina' },
  { name: 'Dek Raka (10 th)', kg: 36, kind: 'anak', note: 'berani' },
  { name: 'Simbah Kakung', kg: 61, kind: 'simbah', note: 'pengalaman' },
  { name: 'Pak Sopir cadangan', kg: 85, kind: 'bapak', note: 'tahu racing line' },
  { name: 'Mbak Intan + bunga', kg: 49, kind: 'mbak', note: 'ringan wangi' },
  { name: 'Mas Arif + tabung gas', kg: 99, kind: 'mas', note: 'jangan nabrak' },
  { name: 'Bu Lastri + beras 25kg', kg: 112, kind: 'ibu', note: 'beras = ballast' },
  { name: 'Dek Nadia (8 th)', kg: 27, kind: 'anak', note: 'kecil-kecil cabai' },
];

export const ITEMS = [
  { id: 'klakson', name: 'Klakson Telolet', icon: '📯', kind: 'boost', text: 'Semua minggir! Boost singkat.' },
  { id: 'esteh', name: 'Es Teh Jumbo', icon: '🧋', kind: 'boost', text: 'Segar! Kecepatan naik.' },
  { id: 'gorengan', name: 'Gorengan Panas', icon: '🍤', kind: 'trap', text: 'Lempar ke belakang, lawan kepanasan.' },
  { id: 'payung', name: 'Payung Pasar', icon: '☂️', kind: 'shield', text: 'Perisai dari item lawan.' },
  { id: 'banserep', name: 'Ban Serep', icon: '🛞', kind: 'shield', text: 'Anti terguling sekali.' },
  { id: 'jamu', name: 'Jamu Kuat', icon: '🌿', kind: 'boost', text: 'Kaki enteng 5 detik.' },
  { id: 'sate', name: 'Sate Usus', icon: '🍢', kind: 'boost', text: 'Angkringan power.' },
  { id: 'kerupuk', name: 'Kerupuk Raksasa', icon: '🍘', kind: 'trap', text: 'Jatuhkan, lawan remuk.' },
  { id: 'lampu', name: 'Lampu Ontel', icon: '🔦', kind: 'vision', text: 'Lihat shortcut berikutnya.' },
  { id: 'uang', name: 'Uang Receh', icon: '🪙', kind: 'trap', text: 'Tabur receh, lawan berhenti.' },
  { id: 'kopi', name: 'Kopi Joss', icon: '☕', kind: 'boost', text: 'Arang membara, gas pol.' },
  { id: 'sarung', name: 'Sarung Ajaib', icon: '🧣', kind: 'shield', text: 'Bungkus diri, kebal.' },
  { id: 'pisang', name: 'Kulit Pisang Raja', icon: '🍌', kind: 'trap', text: 'Klasik pasar.' },
  { id: 'angin', name: 'Angin Merapi', icon: '🌋', kind: 'boost', text: 'Ditiup dari Kaliurang.' },
  { id: 'gamelan', name: 'Gong Gamelan', icon: '🔔', kind: 'stun', text: 'Semua di depan kaget.' },
  { id: 'tiket', name: 'Tiket Keraton', icon: '🎟️', kind: 'shortcut', text: 'Buka gerbang shortcut.' },
  { id: 'minyak', name: 'Minyak Urut', icon: '🧴', kind: 'repair', text: 'Pulih dari miring ekstrem.' },
  { id: 'bendera', name: 'Bendera Start', icon: '🏁', kind: 'boost', text: 'Semangat garis akhir.' },
];

export const TRACKS = [
  { name: 'Malioboro Senja', place: 'Malioboro', laps: 3, curve: 0.7, hill: 0.3, sky: ['#2b1055', '#ff7e47'], ground: '#3d2c4e', landmark: 'tugu' },
  { name: 'Pasar Beringharjo', place: 'Beringharjo', laps: 3, curve: 1.0, hill: 0.2, sky: ['#0f4c5c', '#f4d35e'], ground: '#5c4a2d', landmark: 'pasar' },
  { name: 'Alun-Alun Kidul', place: 'Alkid', laps: 3, curve: 0.5, hill: 0.1, sky: ['#14213d', '#fca311'], ground: '#2d3a2e', landmark: 'beringin' },
  { name: 'Kotagede Perak', place: 'Kotagede', laps: 3, curve: 1.2, hill: 0.4, sky: ['#3a0ca3', '#ff9e6d'], ground: '#4a3b31', landmark: 'joglo' },
  { name: 'Kaliurang Dingin', place: 'Kaliurang', laps: 3, curve: 1.4, hill: 1.0, sky: ['#12355b', '#a8dadc'], ground: '#2f4531', landmark: 'merapi' },
  { name: 'Taman Sari', place: 'Tamansari', laps: 3, curve: 0.9, hill: 0.3, sky: ['#5f0f40', '#fb8b24'], ground: '#54442e', landmark: 'kolam' },
  { name: 'Prawirotaman Malam', place: 'Prawirotaman', laps: 3, curve: 1.1, hill: 0.2, sky: ['#10002b', '#e0aaff'], ground: '#33272a', landmark: 'lampion' },
  { name: 'Imogiri Tanjakan', place: 'Imogiri', laps: 3, curve: 1.3, hill: 1.2, sky: ['#283618', '#dda15e'], ground: '#3f4a2a', landmark: 'tangga' },
  { name: 'Parangtritis Angin', place: 'Parangtritis', laps: 3, curve: 0.8, hill: 0.6, sky: ['#073b4c', '#ffd166'], ground: '#6b5b3e', landmark: 'ombak' },
];

export const FEATS = [
  'Miring Pertama', 'Roda Terangkat 3 Detik', 'Drift Pasar', 'Nyalip di Tikungan',
  'Ganti Penumpang Kilat', 'Tank Ibu-Ibu', 'Anak Kecil Berani', 'Tanpa Terguling',
  'Telolet Master', 'Shortcut Keraton', 'Lap Terakhir Comeback', 'Foto Finish',
  'Raja Malioboro', 'Anti Receh', 'Lean Sempurna', 'Pit Stop 2 Detik',
  'Semua Penumpang Dicoba', 'Juara Becak Miring',
];

export const COUNTS = {
  drivers: DRIVERS.length,
  passengers: PASSENGERS.length,
  combos: DRIVERS.length * PASSENGERS.length,
  items: ITEMS.length,
  tracks: TRACKS.length,
  feats: FEATS.length,
};
