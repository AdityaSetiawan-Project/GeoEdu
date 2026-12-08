// ==========================================
// GAME DATA — GeoEdu Game Hub
// ==========================================

// --- Types ---

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface ProvinceData {
  name: string;
  lat: number;
  lng: number;
  capital: string;
}

export interface MatchingPair {
  id: number;
  term: string;
  definition: string;
}

export interface GameInfo {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: "primary" | "secondary" | "tertiary";
  slug: string;
  difficulty: "Mudah" | "Sedang" | "Sulit";
  duration: string;
  players: string;
}

// --- Game Hub Cards ---

export const gameList: GameInfo[] = [
  {
    id: "tebak-provinsi",
    title: "Tebak Provinsi",
    description:
      "Tunjukkan lokasi provinsi di peta Indonesia! Semakin dekat tebakan kamu, semakin tinggi skor yang didapat.",
    icon: "map-pin",
    color: "primary",
    slug: "/game/tebak-provinsi",
    difficulty: "Sedang",
    duration: "5-10 menit",
    players: "1 pemain",
  },
  {
    id: "geoquiz",
    title: "GeoQuiz Challenge",
    description:
      "Jawab 10 pertanyaan geospasial secepat mungkin! Uji pengetahuanmu tentang GIS, pemetaan, dan teknologi lokasi.",
    icon: "brain",
    color: "secondary",
    slug: "/kuis",
    difficulty: "Sedang",
    duration: "3-5 menit",
    players: "1 pemain",
  },
  {
    id: "cocokkan-istilah",
    title: "Cocokkan Istilah",
    description:
      "Pasangkan istilah geospasial dengan definisinya. Latih pemahaman kosakata GIS dan pemetaan digital!",
    icon: "link",
    color: "tertiary",
    slug: "/game/cocokkan-istilah",
    difficulty: "Mudah",
    duration: "3-5 menit",
    players: "1 pemain",
  },
];

// --- Province Data (38 Provinsi Indonesia) ---

export const provinceData: ProvinceData[] = [
  // --- 1. Pulau Sumatra --- //
  { name: "Aceh", lat: 5.570547, lng: 95.340809, capital: "Banda Aceh" },
  { name: "Sumatera Utara", lat: 3.58063, lng: 98.672, capital: "Medan" },
  { name: "Sumatera Barat", lat: -0.93767, lng: 100.360444, capital: "Padang" },
  { name: "Riau", lat: 0.51771, lng: 101.44584, capital: "Pekanbaru" },
  { name: "Jambi", lat: -1.603998, lng: 103.58358, capital: "Jambi" },
  { name: "Sumatera Selatan", lat: -2.977157, lng: 104.75053, capital: "Palembang" },
  { name: "Bengkulu", lat: -3.82094, lng: 102.283989, capital: "Bengkulu" },
  { name: "Lampung", lat: -5.441206, lng: 105.25829, capital: "Bandar Lampung" },
  {
    name: "Kepulauan Bangka Belitung",
    lat: -2.152921,
    lng: 106.157888,
    capital: "Pangkalpinang",
  },
  {
    name: "Kepulauan Riau",
    lat: 0.876163,
    lng: 104.445223,
    capital: "Tanjungpinang",
  },

  // --- 2. Pulau Jawa --- //
  { name: "DKI Jakarta", lat: -6.177802, lng: 106.828444, capital: "Jakarta" },
  { name: "Jawa Barat", lat: -6.902225, lng: 107.61876, capital: "Bandung" },
  { name: "Jawa Tengah", lat: -6.993481, lng: 110.420243, capital: "Semarang" },
  {
    name: "DI Yogyakarta",
    lat: -7.794743,
    lng: 110.367282,
    capital: "Yogyakarta",
  },
  { name: "Jawa Timur", lat: -7.245567, lng: 112.739166, capital: "Surabaya" },
  { name: "Banten", lat: -6.173707, lng: 106.156635, capital: "Serang" },

  // --- 3. Bali dan Nusa Tenggara --- //
  { name: "Bali", lat: -8.667787, lng: 115.234087, capital: "Denpasar" },
  {
    name: "Nusa Tenggara Barat",
    lat: -8.581476,
    lng: 116.109752,
    capital: "Mataram",
  },
  {
    name: "Nusa Tenggara Timur",
    lat: -10.171315,
    lng: 123.607437,
    capital: "Kupang",
  },

  // --- 4. Pulau Kalimantan --- //
  {
    name: "Kalimantan Barat",
    lat: -0.061003,
    lng: 109.353348,
    capital: "Pontianak",
  },
  {
    name: "Kalimantan Tengah",
    lat: -2.2096,
    lng: 113.9213,
    capital: "Palangka Raya",
  },
  {
    name: "Kalimantan Selatan",
    lat: -3.442,
    lng: 114.832,
    capital: "Banjarbaru",
  },
  {
    name: "Kalimantan Timur",
    lat: -0.5022,
    lng: 117.1536,
    capital: "Samarinda",
  },
  {
    name: "Kalimantan Utara",
    lat: 2.8375,
    lng: 117.3653,
    capital: "Tanjung Selor",
  },

  // --- 5. Pulau Sulawesi --- //
  {
    name: "Sulawesi Utara",
    lat: 1.4748,
    lng: 124.8421,
    capital: "Manado",
  },
  { name: "Gorontalo", lat: 0.5435, lng: 123.0568, capital: "Gorontalo" },
  {
    name: "Sulawesi Tengah",
    lat: -0.8917,
    lng: 119.8707,
    capital: "Palu",
  },
  {
    name: "Sulawesi Barat",
    lat: -2.6748,
    lng: 118.8885,
    capital: "Mamuju",
  },
  {
    name: "Sulawesi Selatan",
    lat: -5.1477,
    lng: 119.4327,
    capital: "Makassar",
  },
  {
    name: "Sulawesi Tenggara",
    lat: -3.9985,
    lng: 122.5129,
    capital: "Kendari",
  },

  // --- 6. Maluku dan Papua --- //
  { name: "Maluku", lat: -3.6954, lng: 128.1814, capital: "Ambon" },
  {
    name: "Maluku Utara",
    lat: 0.7373,
    lng: 127.5588,
    capital: "Sofifi",
  },
  {
    name: "Papua Barat",
    lat: -0.8615,
    lng: 134.062,
    capital: "Manokwari",
  },
  {
    name: "Papua Barat Daya",
    lat: -0.8762,
    lng: 131.2558,
    capital: "Sorong",
  },
  { name: "Papua", lat: -2.5916, lng: 140.669, capital: "Jayapura" },
  {
    name: "Papua Selatan",
    lat: -8.4932,
    lng: 140.4018,
    capital: "Merauke",
  },
  {
    name: "Papua Tengah",
    lat: -3.3667,
    lng: 135.5,
    capital: "Nabire",
  },
  {
    name: "Papua Pegunungan",
    lat: -4.095,
    lng: 138.95,
    capital: "Wamena",
  },
];

// --- GeoQuiz Questions ---

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: "Apa yang dimaksud dengan istilah geospasial?",
    options: [
      "Ilmu tentang susunan batu-batuan di kerak bumi",
      "Gabungan antara geomatika dan informasi untuk menunjukkan posisi suatu objek atau kejadian di bumi",
      "Sistem satelit komunikasi global untuk penyiaran data",
      "Proses mencetak peta secara digital"
    ],
    correctIndex: 1,
    explanation: "Geospasial merupakan gabungan antara geomatika dan informasi yang digunakan untuk menunjukkan posisi suatu objek atau kejadian di permukaan maupun di atas bumi.",
    category: "Dasar Geospasial"
  },
  {
    id: 2,
    question: "Berapa perkiraan persentase data di dunia saat ini yang memiliki komponen spasial (lokasi)?",
    options: ["20%", "50%", "80%", "95%"],
    correctIndex: 2,
    explanation: "Hampir 80% data yang dihasilkan di dunia saat ini memiliki komponen spasial atau lokasi.",
    category: "Dasar Geospasial"
  },
  {
    id: 3,
    question: "Lokasi suatu tempat yang dinyatakan secara presisi menggunakan koordinat garis lintang dan garis bujur disebut ...",
    options: ["Lokasi Relatif", "Lokasi Geografis", "Lokasi Absolut", "Lokasi Spesifik"],
    correctIndex: 2,
    explanation: "Lokasi Absolut adalah lokasi yang dinyatakan secara presisi menggunakan koordinat lintang (latitude) dan bujur (longitude).",
    category: "Dasar Geospasial"
  },
  {
    id: 4,
    question: "Lokasi yang ditentukan berdasarkan posisi atau hubungannya terhadap tempat lain di sekitarnya disebut ...",
    options: ["Lokasi Relatif", "Lokasi Absolut", "Lokasi Dinamis", "Lokasi Tetap"],
    correctIndex: 0,
    explanation: "Lokasi Relatif adalah lokasi yang ditentukan berdasarkan posisi atau hubungannya terhadap tempat lain.",
    category: "Dasar Geospasial"
  },
  {
    id: 5,
    question: "Manakah di bawah ini yang merupakan pemanfaatan informasi geospasial dalam bidang mitigasi bencana?",
    options: [
      "Optimalisasi rute pengiriman logistik",
      "Analisis tata ruang wilayah perkotaan",
      "Penentuan lokasi pembangunan fasilitas umum",
      "Pemetaan zona rawan bencana dan perencanaan jalur evakuasi"
    ],
    correctIndex: 3,
    explanation: "Dalam mitigasi bencana, informasi geospasial digunakan untuk pemetaan zona rawan, perencanaan jalur evakuasi, dan manajemen darurat pasca-bencana.",
    category: "Dasar Geospasial"
  },
  {
    id: 6,
    question: "Aplikasi berbasis web yang memadukan server metadata dan data spasial untuk pencarian data serta webmapping secara daring disebut ...",
    options: ["Website", "Geoportal", "Database Geografi", "SIG Online"],
    correctIndex: 1,
    explanation: "Geoportal adalah konsep aplikasi yang memfasilitasi pengguna untuk mencari data geospasial, melihat peta/webmapping, dan mengakses metadata secara online.",
    category: "Dasar Geospasial"
  },
  {
    id: 7,
    question: "Apa kepanjangan dari singkatan GIS dalam bidang geospasial?",
    options: [
      "Global Information System",
      "Geospatial Integration Server",
      "Geographic Information System",
      "Geological Indicator System"
    ],
    correctIndex: 2,
    explanation: "GIS (Geographic Information System) merupakan sistem informasi berbasis komputer untuk memberikan bentuk digital dan menganalisis permukaan geografi bumi.",
    category: "GIS"
  },
  {
    id: 8,
    question: "Menurut Purwadhi (1994), Sistem Informasi Geografis (SIG) mengorganisir tiga hal secara simultan untuk memperoleh informasi keruangan, yaitu ...",
    options: [
      "Perangkat keras (hardware), perangkat lunak (software), dan data",
      "Data vektor, data raster, dan peta dasar",
      "Satelit, server jaringan, dan komputer",
      "Skala, legenda, dan koordinat peta"
    ],
    correctIndex: 0,
    explanation: "Purwadhi (1994) menyatakan bahwa SIG mengorganisir perangkat keras (hardware), perangkat lunak (software), dan data secara simultan.",
    category: "GIS"
  },
  {
    id: 9,
    question: "Manakah yang BUKAN termasuk tiga karakteristik dasar SIG menurut Purwadhi (1994)?",
    options: [
      "Mempunyai fenomena aktual",
      "Merupakan suatu kejadian di suatu lokasi",
      "Mempunyai dimensi waktu",
      "Memiliki resolusi spasial tinggi"
    ],
    correctIndex: 3,
    explanation: "Tiga karakteristik dasar SIG menurut Purwadhi adalah fenomena aktual, kejadian lokasi, dan dimensi waktu. Resolusi spasial tinggi bukan bagian dari ketiga karakteristik dasar tersebut.",
    category: "GIS"
  },
  {
    id: 10,
    question: "Sistem Informasi Geografis (GIS) terdiri atas 5 komponen utama. Manakah di bawah ini yang BUKAN termasuk komponen utama GIS?",
    options: [
      "Perangkat Keras (Hardware)",
      "Perangkat Lunak (Software)",
      "Satelit GPS",
      "Sumber Daya Manusia (SDM)"
    ],
    correctIndex: 2,
    explanation: "Lima komponen utama GIS adalah Hardware, Software, Data, Sumber Daya Manusia (SDM), dan Metode/Prosedur. Satelit GPS bukan komponen utama GIS secara langsung.",
    category: "GIS"
  },
  {
    id: 11,
    question: "Jenis data geospasial yang direpresentasikan dalam bentuk titik, garis, dan poligon adalah ...",
    options: ["Data Raster", "Data Vektor", "Data Atribut", "Data Spasial Dasar"],
    correctIndex: 1,
    explanation: "Data Vektor direpresentasikan dalam bentuk titik (point), garis (line), dan area/poligon (polygon).",
    category: "GIS"
  },
  {
    id: 12,
    question: "Jenis data geospasial yang direpresentasikan sebagai struktur sel grid atau piksel (picture element) adalah ...",
    options: ["Data Raster", "Data Vektor", "Data Topografi", "Data Matriks"],
    correctIndex: 0,
    explanation: "Data Raster direpresentasikan sebagai struktur sel grid yang disebut dengan piksel (picture element).",
    category: "GIS"
  },
  {
    id: 13,
    question: "Representasi grafis atau visual dari permukaan bumi maupun bagian tertentu dari permukaan bumi disebut ...",
    options: ["Globe", "Foto Udara", "Peta", "Citra Satelit"],
    correctIndex: 2,
    explanation: "Peta adalah representasi grafis atau visual dari permukaan bumi atau bagian tertentu dari permukaan bumi.",
    category: "Pemetaan"
  },
  {
    id: 14,
    question: "Unsur peta berupa angka yang menunjukkan perbandingan jarak di peta terhadap jarak sebenarnya di permukaan bumi disebut ...",
    options: ["Skala", "Legenda", "Proyeksi", "Koordinat"],
    correctIndex: 0,
    explanation: "Skala pada peta adalah angka yang menunjukkan perbandingan antara jarak di peta dan jarak sebenarnya di lapangan.",
    category: "Pemetaan"
  },
  {
    id: 15,
    question: "Unsur peta yang berisi penjelasan simbol-simbol kenampakan di muka bumi (berupa titik, garis, dan area) adalah ...",
    options: ["Skala", "Judul Peta", "Legenda", "Koordinat"],
    correctIndex: 2,
    explanation: "Legenda berisi simbol-simbol kenampakan unsur di muka bumi yang digambarkan dengan titik, garis, dan area beserta penjelasannya.",
    category: "Pemetaan"
  },
  {
    id: 16,
    question: "Nilai numerik berupa garis lintang (latitude) dan bujur (longitude) yang menentukan posisi absolut suatu titik pada peta disebut ...",
    options: ["Elevasi", "Koordinat", "Skala", "Proyeksi"],
    correctIndex: 1,
    explanation: "Koordinat adalah nilai numerik berupa garis lintang (latitude) dan bujur (longitude) yang menentukan posisi absolut suatu titik di permukaan bumi.",
    category: "Pemetaan"
  },
  {
    id: 17,
    question: "Jenis peta yang dibuat berdasarkan peta dasar dan menampilkan tema khusus tertentu (misalnya kepadatan penduduk atau penggunaan lahan) disebut ...",
    options: ["Peta Umum", "Peta Topografi", "Peta Tematik", "Peta Rupa Bumi"],
    correctIndex: 2,
    explanation: "Peta tematik adalah peta yang dibuat berdasarkan peta dasar dan memuat tema-tema tertentu, seperti penggunaan lahan, geomorfologi, atau kepadatan penduduk.",
    category: "Pemetaan"
  },
  {
    id: 18,
    question: "Peraturan Presiden yang menjadi landasan hukum penyelenggaraan Satu Data Indonesia (SDI) secara nasional adalah ...",
    options: [
      "Perpres No. 4 Tahun 2011",
      "Perpres No. 39 Tahun 2019",
      "Perpres No. 27 Tahun 2014",
      "Perpres No. 13 Tahun 2022"
    ],
    correctIndex: 1,
    explanation: "Perpres Nomor 39 Tahun 2019 mengatur tentang tata kelola Satu Data Indonesia secara nasional.",
    category: "Hukum"
  },
  {
    id: 19,
    question: "Satu Data Indonesia (SDI) memiliki empat prinsip utama. Manakah di bawah ini yang BUKAN termasuk prinsip SDI?",
    options: [
      "Standar Data",
      "Metadata",
      "Interoperabilitas Data",
      "Kerahasiaan Mutlak"
    ],
    correctIndex: 3,
    explanation: "Empat prinsip Satu Data Indonesia adalah Standar Data, Metadata, Interoperabilitas Data, serta Kode Referensi dan/atau Data Induk.",
    category: "Hukum"
  },
  {
    id: 20,
    question: "Prinsip Satu Data Indonesia berupa kemampuan data untuk dibagipakaikan antar sistem elektronik yang saling berinteraksi disebut ...",
    options: [
      "Integritas Data",
      "Interoperabilitas Data",
      "Standardisasi Data",
      "Metadata"
    ],
    correctIndex: 1,
    explanation: "Interoperabilitas Data adalah kemampuan data untuk dibagipakaikan antar sistem elektronik yang berbeda.",
    category: "Hukum"
  },
  {
    id: 21,
    question: "Informasi dalam bentuk struktur dan format baku yang digunakan untuk menjelaskan dan mendeskripsikan suatu data disebut ...",
    options: ["Standar Data", "Kode Referensi", "Metadata", "Data Induk"],
    correctIndex: 2,
    explanation: "Metadata adalah informasi dalam bentuk struktur dan format yang baku untuk menjelaskan data.",
    category: "Hukum"
  },
  {
    id: 22,
    question: "Berdasarkan Perpres Nomor 39 Tahun 2019, tiga kelompok jenis data utama yang diatur dalam Satu Data Indonesia adalah ...",
    options: [
      "Data Statistik, Data Geospasial, dan Data Keuangan Negara",
      "Data Kependudukan, Data Pendidikan, dan Data Kesehatan",
      "Data Vektor, Data Raster, dan Data Tabular",
      "Data Pusat, Data Daerah, dan Data Desa"
    ],
    correctIndex: 0,
    explanation: "Jenis data yang diatur dalam Perpres SDI meliputi Data Statistik, Data Geospasial, dan Data Keuangan Negara.",
    category: "Hukum"
  },
  {
    id: 23,
    question: "Berdasarkan Peraturan Bupati Batang Nomor 13 Tahun 2022 tentang Satu Data Daerah, instansi manakah yang bertindak sebagai Walidata Daerah?",
    options: ["Bappeda", "Dinas PU PR", "Dinas Kominfo", "BPS"],
    correctIndex: 2,
    explanation: "Menurut Perbup Batang Nomor 13 Tahun 2022, peran Walidata Daerah dipegang oleh Dinas Kominfo.",
    category: "Hukum"
  },
  {
    id: 24,
    question: "Berdasarkan Peraturan Bupati Batang Nomor 13 Tahun 2022, instansi manakah yang menjadi Pembina Data Geospasial di tingkat daerah?",
    options: ["BPS", "Dinas PU PR", "Bappeda", "Dinas Kominfo"],
    correctIndex: 1,
    explanation: "Dalam Perbup Batang Nomor 13 Tahun 2022, BPS menjadi Pembina Data Statistik sedangkan Dinas PU PR bertindak sebagai Pembina Data Geospasial tingkat daerah.",
    category: "Hukum"
  },
  {
    id: 25,
    question: "Wadah komunikasi tingkat daerah yang dikoordinasikan oleh Kepala Bappeda untuk menetapkan daftar data prioritas disebut ...",
    options: ["Forum Satu Data", "Sekretariat SDI", "Dewan Pengarah", "Walidata Daerah"],
    correctIndex: 0,
    explanation: "Forum Satu Data adalah wadah komunikasi dan koordinasi yang dipimpin Kepala Bappeda untuk merumuskan kebijakan teknis dan menetapkan daftar data prioritas.",
    category: "Hukum"
  },
  {
    id: 26,
    question: "Dalam penyelenggaraan Satu Data Indonesia, penyebarluasan data pemerintah agar dapat diakses secara gratis oleh instansi dan publik dilakukan melalui ...",
    options: ["Website Dinas", "Portal Satu Data", "Media Sosial", "Aplikasi Geoportal"],
    correctIndex: 1,
    explanation: "Penyebarluasan data dalam kerangka Satu Data Indonesia dilakukan melalui Portal Satu Data secara gratis bagi instansi dan publik.",
    category: "Hukum"
  },
  {
    id: 27,
    question: "Apa kepanjangan dari KUGI dalam standar pengelolaan data geospasial di Indonesia?",
    options: [
      "Kamus Utama Geospasial Indonesia",
      "Katalog Unsur Geografi Indonesia",
      "Klasifikasi Umum Geografi Indonesia",
      "Kumpulan Unit Geospasial Indonesia"
    ],
    correctIndex: 1,
    explanation: "KUGI merupakan singkatan dari Katalog Unsur Geografi Indonesia, yaitu standar pengelolaan dan penamaan unsur-unsur geografi nasional.",
    category: "GIS"
  },
  {
    id: 28,
    question: "KUGI memberikan pedoman dalam penyusunan data geospasial. Manakah di bawah ini yang BUKAN merupakan cakupan pedoman KUGI?",
    options: [
      "Sistem pemberian dan struktur kode",
      "Penetapan tipe unsur",
      "Menghitung anggaran biaya pemetaan",
      "Atribut dan relasi antar unsur"
    ],
    correctIndex: 2,
    explanation: "Pedoman KUGI mencakup sistem dan struktur kode, penetapan tipe unsur, atribut dan relasi antar unsur, serta aturan dokumentasi data.",
    category: "GIS"
  },
  {
    id: 29,
    question: "Apa tujuan utama ditetapkannya kebijakan Satu Data Indonesia (Perpres Nomor 39 Tahun 2019)?",
    options: [
      "Menghapus peran Badan Pusat Statistik (BPS)",
      "Mewujudkan keterpaduan perencanaan, pelaksanaan, evaluasi, dan pengendalian pembangunan",
      "Mengurangi seluruh anggaran teknologi pemerintah",
      "Membatasi akses publik terhadap seluruh data pemerintah"
    ],
    correctIndex: 1,
    explanation: "Tujuan Satu Data Indonesia adalah mewujudkan keterpaduan perencanaan, pelaksanaan, evaluasi, dan pengendalian pembangunan melalui data yang akurat, mutakhir, terpadu, dan akuntabel.",
    category: "Hukum"
  },
  {
    id: 30,
    question: "Menurut Perbup Batang Nomor 13 Tahun 2022, sifat data dalam tata kelola Satu Data Daerah dibagi menjadi dua kategori, yaitu ...",
    options: [
      "Data Publik dan Data Rahasia",
      "Data Vektor dan Data Raster",
      "Data Utama dan Data Pendukung",
      "Data Pusat dan Data Daerah"
    ],
    correctIndex: 0,
    explanation: "Menurut Perbup Batang Nomor 13 Tahun 2022, sifat data terdiri atas Data Publik dan Data Rahasia (khusus kepentingan pemerintah daerah sesuai ketentuan KIP).",
    category: "Hukum"
  },
  {
    id: 31,
    question: "Dalam klasifikasi jenis peta, peta dasar yang digunakan sebagai acuan dalam pembuatan peta tematik disebut ...",
    options: ["Peta induk", "Peta kerangka", "Peta topografi", "Peta proyeksi"],
    correctIndex: 1,
    explanation: "Pada materi Jenis Peta, peta dasar untuk pembuatan peta rupa bumi disebut peta induk, sedangkan peta dasar untuk pembuatan peta tematik disebut peta kerangka.",
    category: "Pemetaan"
  },
  {
    id: 32,
    question: "Unsur pemetaan yang menentukan cara memindahkan bentuk permukaan bumi yang melengkung ke bidang datar disebut ...",
    options: ["Skala peta", "Legenda peta", "Proyeksi peta", "Orientasi utara"],
    correctIndex: 2,
    explanation: "Proyeksi peta menentukan cara memindahkan permukaan bumi ke bidang datar, sedangkan skala menentukan tingkat detail peta.",
    category: "Pemetaan"
  },
  {
    id: 33,
    question: "Contoh perangkat lunak (software) yang berfungsi untuk mengolah dan menganalisis data spasial dalam komponen GIS adalah ...",
    options: [
      "ArcGIS dan QGIS",
      "Scanner dan Printer",
      "PostgreSQL dan HTML",
      "GPS Receiver dan Plotter"
    ],
    correctIndex: 0,
    explanation: "Dalam 5 komponen utama GIS, perangkat lunak (software) seperti ArcGIS dan QGIS menyediakan fungsi spasial untuk mengelola dan menganalisis data geografis.",
    category: "GIS"
  },
  {
    id: 34,
    question: "Berdasarkan ketentuan teknis penamaan dan struktur data KUGI, berapakah batas maksimal panjang karakter untuk judul atribut (nama kolom)?",
    options: ["8 karakter", "10 karakter", "25 karakter", "50 karakter"],
    correctIndex: 1,
    explanation: "Dalam ketentuan teknis KUGI, nama unsur tidak boleh mengandung spasi dan judul atribut (kolom) maksimal terdiri atas 10 karakter (sedangkan tipe Text/String memiliki panjang 50).",
    category: "GIS"
  },
  {
    id: 35,
    question: "Jika ingin membuat 'Peta Sebaran Stunting Per Wilayah' dengan memakai unsur KUGI ADMINISTRASI_AR ditambah atribut statistik tematik, pendekatan kesesuaian KUGI apakah yang digunakan?",
    options: [
      "Data Persis Sama",
      "Tema Mendekati",
      "Integrasi Spasial-Statistik",
      "Struktur Data Mandiri"
    ],
    correctIndex: 2,
    explanation: "Penggunaan unsur KUGI terdekat (seperti ADMINISTRASI_AR) yang dipadukan dengan atribut statistik tematik termasuk pendekatan Integrasi Spasial-Statistik.",
    category: "GIS"
  },
  {
    id: 36,
    question: "Undang-undang yang menjadi landasan utama seluruh kebijakan penyelenggaraan informasi geospasial di Indonesia adalah ...",
    options: [
      "UU Nomor 4 Tahun 2011",
      "Perpres Nomor 27 Tahun 2014",
      "PP Nomor 45 Tahun 2021",
      "PerBIG Nomor 3 Tahun 2023"
    ],
    correctIndex: 0,
    explanation: "UU Nomor 4 Tahun 2011 tentang Informasi Geospasial merupakan landasan hukum utama bagi seluruh kebijakan data spasial nasional di Indonesia.",
    category: "Hukum"
  },
  {
    id: 37,
    question: "Peraturan Presiden yang mengatur tentang Jaringan Informasi Geospasial Nasional (JIGN) untuk simpul jaringan dan alur berbagi data antarlembaga adalah ...",
    options: [
      "Perpres Nomor 27 Tahun 2014",
      "Perpres Nomor 39 Tahun 2019",
      "PP Nomor 45 Tahun 2021",
      "PerBIG Nomor 1 Tahun 2024"
    ],
    correctIndex: 0,
    explanation: "Perpres Nomor 27 Tahun 2014 tentang Jaringan Informasi Geospasial Nasional (JIGN) mengatur simpul jaringan dan alur berbagi data geospasial antarlembaga.",
    category: "Hukum"
  },
  {
    id: 38,
    question: "Berdasarkan PerBIG Nomor 3 Tahun 2023, standar baku apakah yang wajib digunakan dalam penyusunan metadata informasi geospasial oleh simpul jaringan di Indonesia?",
    options: [
      "SNI 8843-1 / ISO 19115",
      "ISO 9001 / SNI 1900",
      "SNI 19-6728 / KUGI v1",
      "IEEE 802.11 / RFC 7946"
    ],
    correctIndex: 0,
    explanation: "Sesuai PerBIG Nomor 3 Tahun 2023, metadata geospasial di Indonesia wajib menggunakan format baku SNI 8843-1 yang mengadopsi standar internasional ISO 19115.",
    category: "Hukum"
  },
  {
    id: 39,
    question: "Dalam manajemen kualitas data geospasial, dokumen yang memuat proses pengecekan dan verifikasi data selama tahap produksi berlangsung disebut ...",
    options: [
      "Quality Control (QC)",
      "Quality Evaluation (QE)",
      "Quality Assurance (QA)",
      "Data Quality Statement"
    ],
    correctIndex: 0,
    explanation: "Quality Control (QC) memuat proses pengecekan dan verifikasi data selama produksi, sedangkan QE menilai kualitas hasil produksi dan QA menjamin pemenuhan standar kualitas.",
    category: "Hukum"
  },
  {
    id: 40,
    question: "Dalam struktur penyelenggara Satu Data Indonesia (SDI) tingkat pusat menurut Perpres No. 39 Tahun 2019, siapakah yang mengetuai Dewan Pengarah?",
    options: [
      "Kepala Badan Informasi Geospasial (BIG)",
      "Menteri PPN / Kepala Bappenas",
      "Menteri Komunikasi dan Informatika",
      "Kepala Badan Pusat Statistik (BPS)"
    ],
    correctIndex: 1,
    explanation: "Dewan Pengarah Satu Data Indonesia di tingkat pusat diketuai oleh Menteri PPN / Kepala Bappenas yang bertugas mengoordinasikan kebijakan dan melapor kepada Presiden.",
    category: "Hukum"
  }
];


// --- Matching Pairs ---

export const matchingPairsPool: MatchingPair[] = [
  {
    id: 1,
    term: "Geospasial",
    definition: "Gabungan geomatika dan informasi untuk menunjukkan posisi objek"
  },
  {
    id: 2,
    term: "Lokasi Absolut",
    definition: "Lokasi presisi menggunakan koordinat lintang dan bujur"
  },
  {
    id: 3,
    term: "Lokasi Relatif",
    definition: "Lokasi berdasarkan hubungannya terhadap tempat lain"
  },
  {
    id: 4,
    term: "Geoportal",
    definition: "Sistem untuk mencari metadata dan data spasial online"
  },
  {
    id: 5,
    term: "GIS",
    definition: "Sistem komputer untuk menganalisa permukaan geografi bumi"
  },
  {
    id: 6,
    term: "Data Vektor",
    definition: "Data spasial berbasis titik, garis, dan poligon"
  },
  {
    id: 7,
    term: "Data Raster",
    definition: "Data spasial berbasis struktur sel grid atau piksel"
  },
  {
    id: 8,
    term: "Peta",
    definition: "Representasi grafis atau visual dari permukaan bumi"
  },
  {
    id: 9,
    term: "Skala",
    definition: "Perbandingan jarak di peta dengan jarak sebenarnya"
  },
  {
    id: 10,
    term: "Legenda",
    definition: "Penjelasan simbol-simbol yang digunakan pada peta"
  },
  {
    id: 11,
    term: "Koordinat",
    definition: "Nilai numerik lintang dan bujur penentu posisi absolut"
  },
  {
    id: 12,
    term: "Metadata",
    definition: "Struktur dan format baku untuk menjelaskan data"
  },
  {
    id: 13,
    term: "Interoperabilitas",
    definition: "Kemampuan data untuk dibagipakaikan antar sistem berbeda"
  },
  {
    id: 14,
    term: "KUGI",
    definition: "Katalog standar unsur geografi Indonesia"
  },
  {
    id: 15,
    term: "Peta Tematik",
    definition: "Peta yang memuat tema-tema tertentu"
  },
  {
    id: 16,
    term: "SDI",
    definition: "Satu Data Indonesia untuk keterpaduan tata kelola data"
  }
];

