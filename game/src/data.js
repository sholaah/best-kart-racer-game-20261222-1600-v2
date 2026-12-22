// BECAK MIRING data tables: drivers, passengers, items, tracks, feats.
// Handling is computed from passenger weight, so every pairing plays differently.

export const DRIVERS = [
  { name: "Pak Slamet", color: "#e63946", pedal: 0.92, grip: 1.05 },
  { name: "Mas Bimo", color: "#f4a261", pedal: 1.08, grip: 0.94 },
  { name: "Pakde Wiryo", color: "#2a9d8f", pedal: 0.95, grip: 1.1 },
  { name: "Joko Lincah", color: "#e9c46a", pedal: 1.12, grip: 0.88 },
  { name: "Pak Tono", color: "#4361ee", pedal: 1.0, grip: 1.0 },
  { name: "Mbah Sastro", color: "#9b5de5", pedal: 0.88, grip: 1.15 },
  { name: "Dedi Kencang", color: "#f15bb5", pedal: 1.15, grip: 0.85 },
  { name: "Pak Rudi", color: "#00bbf9", pedal: 1.02, grip: 0.98 },
  { name: "Kang Udin", color: "#80b918", pedal: 0.98, grip: 1.04 },
  { name: "Pak Harto", color: "#fb8500", pedal: 0.9, grip: 1.08 },
  { name: "Rian Ngebut", color: "#ff006e", pedal: 1.1, grip: 0.9 },
  { name: "Pak Wawan", color: "#3a86ff", pedal: 0.96, grip: 1.02 },
];

// kg decides the handling class: light = nimble but tippy, heavy = stable but slow to turn.
export const PASSENGERS = [
  { name: "Dek Laras", kg: 22, note: "anak SD, lincah" },
  { name: "Dek Bima", kg: 26, note: "bawa layangan" },
  { name: "Mbak Rina", kg: 48, note: "mahasiswa" },
  { name: "Mas Fajar", kg: 55, note: "ojek online libur" },
  { name: "Bu Sari", kg: 62, note: "guru TK" },
  { name: "Pak Guru Darto", kg: 68, note: "bawa tas penuh buku" },
  { name: "Bu Lastri + belanjaan", kg: 84, note: "dari Pasar Beringharjo" },
  { name: "Bapak bawa galon", kg: 88, note: "momentum besar" },
  { name: "Mbah Putri", kg: 45, note: "tenang, tidak panik" },
  { name: "Dek Tania", kg: 31, note: "berani miring" },
  { name: "Mas Yuda", kg: 72, note: "atlet futsal" },
  { name: "Bu RT", kg: 76, note: "semua minggir" },
  { name: "Dek Nadia", kg: 28, note: "ringan sekali" },
  { name: "Pak Lurah", kg: 95, note: "paling stabil" },
  { name: "Mbak Diah", kg: 52, note: "bawa kucing" },
  { name: "Kang bakso", kg: 79, note: "gerobak ikut miring" },
  { name: "Dek Ilham", kg: 35, note: "suka teriak" },
  { name: "Bu Bidan", kg: 58, note: "tangan mantap" },
  { name: "Mas Galih", kg: 66, note: "tour guide" },
  { name: "Ibu hamil 7 bulan", kg: 70, note: "pelan-pelan ya pak" },
  { name: "Dek Sinta", kg: 24, note: "seperti kapas" },
  { name: "Pak Sopir bus", kg: 82, note: "hafal semua tikungan" },
  { name: "Mbak Ayu", kg: 50, note: "bawa gitar" },
  { name: "Kakek dalang", kg: 60, note: "miring seperti wayang" },
];

export const ITEMS = [
  { name: "Klakson Telolet", icon: "📯", effect: "shockwave", desc: "Rival di depan kaget, melambat" },
  { name: "Payung Terbuka", icon: "☂️", effect: "shield", desc: "Menangkis satu serangan" },
  { name: "Gorengan Panas", icon: "🍤", effect: "boost", desc: "Boost pedas singkat" },
  { name: "Es Teh Jumbo", icon: "🧋", effect: "cool", desc: "Ban tidak selip 5 detik" },
  { name: "Ban Serep", icon: "🛞", effect: "grip", desc: "Grip naik, anti terguling" },
  { name: "Sate Usus", icon: "🍢", effect: "magnet", desc: "Menarik item terdekat" },
  { name: "Kopi Joss", icon: "☕", effect: "boost2", desc: "Boost panjang" },
  { name: "Bensin Eceran", icon: "⛽", effect: "boost", desc: "Dorong! Boost sedang" },
  { name: "Tiker Lipat", icon: "🧺", effect: "trap", desc: "Jatuhkan tiker, rival selip" },
  { name: "Kulit Pisang", icon: "🍌", effect: "trap", desc: "Klasik pasar" },
  { name: "Petasan Kecil", icon: "🧨", effect: "spin", desc: "Rival terdekat berputar sekali" },
  { name: "Lampu Blencong", icon: "🪔", effect: "ghost", desc: "Tembus rival 3 detik" },
  { name: "Jamu Kuat", icon: "🍵", effect: "pedal", desc: "Kaki tukang jadi ringan" },
  { name: "Angin Kaliurang", icon: "🌬️", effect: "wind", desc: "Dorongan angin gunung" },
  { name: "Kerupuk Raksasa", icon: "🍘", effect: "shield", desc: "Perisai renyah" },
  { name: "Suling Bambu", icon: "🎋", effect: "charm", desc: "Rival ikut irama, melambat" },
  { name: "Tahu Gejrot", icon: "🌶️", effect: "boost2", desc: "Pedasnya nendang" },
  { name: "Peta Keraton", icon: "🗺️", effect: "shortcut", desc: "Buka shortcut gang keraton" },
];

export const TRACKS = [
  { name: "Malioboro Sprint", laps: 3, curveSeed: 7, sky: ["#ffd9a0", "#ff9e7d"], ground: "#7a9e43" },
  { name: "Pasar Beringharjo Loop", laps: 3, curveSeed: 13, sky: ["#ffe8c2", "#ffb37d"], ground: "#8aa653" },
  { name: "Alun-Alun Kidul Ring", laps: 4, curveSeed: 21, sky: ["#2b2d5c", "#7b4b94"], ground: "#3d5a3a" },
  { name: "Kotagede Silver Run", laps: 3, curveSeed: 5, sky: ["#cfe8ff", "#8ecae6"], ground: "#6a994e" },
  { name: "Kaliurang Climb", laps: 2, curveSeed: 31, sky: ["#d8f3dc", "#95d5b2"], ground: "#40916c" },
  { name: "Tugu Jogja Circuit", laps: 3, curveSeed: 11, sky: ["#fff3b0", "#f4a261"], ground: "#7a9e43" },
  { name: "Sarkem Night Dash", laps: 3, curveSeed: 17, sky: ["#1d3557", "#457b9d"], ground: "#2d4a32" },
  { name: "Pantai Parangtritis", laps: 2, curveSeed: 27, sky: ["#caf0f8", "#90e0ef"], ground: "#e9d8a6" },
  { name: "Keraton Shortcut GP", laps: 3, curveSeed: 3, sky: ["#fde2e4", "#e5989b"], ground: "#74a57f" },
];

export const FEATS = [
  "Miring 45° tanpa terguling", "Ganti penumpang di pit", "Menang dengan anak 22kg",
  "Menang dengan Pak Lurah 95kg", "Drift 3 detik penuh", "Telolet kena 3 rival",
  "Shortcut keraton terbuka", "Lap terakhir dari posisi 12", "Tanpa item sama sekali",
  "Roda terangkat 100 meter", "Boost kopi joss beruntun", "Finish di bawah 90 detik",
  "Semua 9 lintasan podium", "288 kombinasi dicoba", "Tidak pernah terguling semusim",
  "Menyalip di garis finish", "Payung menangkis petasan", "Juara Alun-Alun malam",
];

export const COMBOS = DRIVERS.length * PASSENGERS.length; // 288

export function handlingFor(driver, passenger) {
  const kg = passenger.kg;
  return {
    leanRate: (1.6 - kg / 90) * driver.grip,      // light passenger leans fast
    tipLimit: 0.55 + kg / 110,                     // heavy passenger resists tipping
    topSpeed: (0.92 + driver.pedal * 0.12) * (1.08 - kg / 700),
    accel: driver.pedal * (1.15 - kg / 260),
    label: kg < 35 ? "LINCAH · RAWAN GULING" : kg < 65 ? "SEIMBANG" : "STABIL · LAMBAT BELOK",
  };
}
