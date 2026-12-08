import { Book, FileText, Database, Layers, LucideIcon } from "lucide-react";

export interface ReferenceItem {
  id: string;
  title: string;
  description: string;
  category: "Modul" | "Dokumen" | "Dataset" | "Jurnal";
  icon: LucideIcon;
  color: string;
  fileSize: string;
  fileType: "PDF" | "ZIP" | "DOCX" | "SHP" | "XLSX";
  fileName: string;
}

export interface ReferenceMetadata {
  title: string;
  description: string;
  category: "Modul" | "Dokumen" | "Dataset" | "Jurnal";
  icon: LucideIcon;
  color: string;
}

export const referenceMetadataMap: Record<string, ReferenceMetadata> = {
  "3 Peraturan BIG Nomor 18 Tahun 2021.pdf": {
    title: "Peraturan BIG No. 18 Tahun 2021",
    description: "Peraturan Badan Informasi Geospasial mengenai Tata Cara Penyelenggaraan Pengumpulan, Pengolahan, Penyimpanan, dan Penggunaan Data Geospasial.",
    category: "Dokumen",
    icon: FileText,
    color: "bg-emerald-500",
  },
  "3. Materi Integrasi Spasial dan Statistik.pdf": {
    title: "Integrasi Data Spasial & Statistik",
    description: "Materi pembelajaran mengenai integrasi data spasial dengan data statistik untuk analisis kewilayahan yang komprehensif.",
    category: "Modul",
    icon: Layers,
    color: "bg-blue-500",
  },
  "4. Analisis Data QGIS.pdf": {
    title: "Analisis Data dengan QGIS",
    description: "Panduan praktis melakukan analisis data spasial (vektor & raster) menggunakan software open-source QGIS.",
    category: "Modul",
    icon: Book,
    color: "bg-indigo-500",
  },
  "4.1 Geotagging dan Layout Peta.pdf": {
    title: "Geotagging & Layout Peta",
    description: "Tutorial mendesain layout peta kartografis dan teknik geotagging dokumentasi foto lapangan.",
    category: "Modul",
    icon: Book,
    color: "bg-rose-500",
  },
  "5. Penyebarluasan Data dan Informasi Geospasial.pdf": {
    title: "Penyebarluasan Data Geospasial",
    description: "Modul pengenalan sistem penyebarluasan data dan informasi geospasial serta kebijakan berbagi pakai data.",
    category: "Modul",
    icon: Book,
    color: "bg-purple-500",
  },
  "6. Materi Metadata Sikambing.pdf": {
    title: "Penyusunan Metadata Sikambing",
    description: "Materi pelatihan pengelolaan dan input metadata informasi geospasial melalui sistem Sikambing BIG.",
    category: "Modul",
    icon: Database,
    color: "bg-amber-500",
  },
  "7096-26990-1-PB.pdf": {
    title: "Jurnal Aplikasi Informasi Spasial",
    description: "Publikasi jurnal ilmiah mengenai pemanfaatan sistem informasi geografis untuk analisis keruangan.",
    category: "Jurnal",
    icon: Layers,
    color: "bg-violet-500",
  },
  "Buku pintar pengelolaan data dan IG_compressed.pdf": {
    title: "Buku Pintar Pengelolaan Data & IG",
    description: "Buku saku dan panduan ringkas tata kelola data serta Informasi Geospasial (IG) untuk pemangku kepentingan.",
    category: "Dokumen",
    icon: FileText,
    color: "bg-teal-500",
  },
  "ilham,+291-303__823-1936-1-ED.pdf": {
    title: "Studi Kasus Analisis Geospasial",
    description: "Artikel jurnal ilmiah yang membahas studi kasus pemecahan masalah spasial di Indonesia.",
    category: "Jurnal",
    icon: Layers,
    color: "bg-fuchsia-500",
  },
  "konsep-dasar-sig.pdf": {
    title: "Modul Konsep Dasar SIG",
    description: "Bahan ajar mengenai dasar-dasar Sistem Informasi Geografis, komponen perangkat keras/lunak, dan analisis dasar.",
    category: "Modul",
    icon: Book,
    color: "bg-sky-500",
  },
  "OJS+EBC+GEOSPASIAL.pdf": {
    title: "Jurnal Riset Teknologi Geospasial",
    description: "Jurnal penelitian akademik mengenai tren terbaru teknologi survei pemetaan dan geodesi.",
    category: "Jurnal",
    icon: Layers,
    color: "bg-purple-500",
  },
  "Pengantar Standar Data Geospasial.pdf": {
    title: "Pengantar Standar Data Geospasial",
    description: "Dokumen pengenalan spesifikasi teknis dan standar data geospasial nasional untuk integrasi data.",
    category: "Dokumen",
    icon: FileText,
    color: "bg-emerald-500",
  },
  "peraturan-big-no-3-tahun-2025.pdf": {
    title: "Peraturan BIG No. 3 Tahun 2025",
    description: "Peraturan Badan Informasi Geospasial terbaru mengenai standar penyelenggaraan informasi geospasial di Indonesia.",
    category: "Dokumen",
    icon: FileText,
    color: "bg-red-500",
  },
  "Sosialisasi Layanan.pdf": {
    title: "Panduan Sosialisasi Layanan BIG",
    description: "Materi penjelasan layanan publik, pengaduan, dan permohonan data peta resmi di BIG.",
    category: "Dokumen",
    icon: FileText,
    color: "bg-cyan-500",
  },
  "Teknik-Geospasial-KLS-X-Sem-1.pdf": {
    title: "Buku Teknik Geospasial Kelas X",
    description: "Buku sekolah elektronik (BSE) resmi mata pelajaran Teknik Geospasial SMK Semester 1.",
    category: "Modul",
    icon: Book,
    color: "bg-blue-600",
  }
};

// Fallback data lokal jika koneksi ke Supabase gagal
export const referenceData: ReferenceItem[] = [
  {
    id: "ref-1",
    title: "Modul Dasar GIS & Pemetaan",
    description: "Panduan lengkap mengenai konsep dasar Geographic Information System (GIS) dan teknik pemetaan dasar untuk pemula.",
    category: "Modul",
    icon: Book,
    color: "bg-blue-500",
    fileSize: "4.2 MB",
    fileType: "PDF",
    fileName: "modul-dasar-gis-pemetaan.pdf",
  },
  {
    id: "ref-2",
    title: "Standar Metadata Spasial Indonesia",
    description: "Dokumen resmi mengenai standar metadata untuk data geospasial di Indonesia sesuai dengan aturan Badan Informasi Geospasial.",
    category: "Dokumen",
    icon: FileText,
    color: "bg-emerald-500",
    fileSize: "1.8 MB",
    fileType: "PDF",
    fileName: "standar-metadata-spasial-indonesia.pdf",
  },
  {
    id: "ref-4",
    title: "Jurnal Teknologi Geospasial Vol. 12",
    description: "Kumpulan artikel ilmiah mengenai perkembangan teknologi geospasial terbaru dan implementasinya di Indonesia.",
    category: "Jurnal",
    icon: Layers,
    color: "bg-purple-500",
    fileSize: "3.1 MB",
    fileType: "PDF",
    fileName: "jurnal-teknologi-geospasial-vol12.pdf",
  },
  {
    id: "ref-5",
    title: "Panduan Penggunaan Software QGIS",
    description: "Tutorial praktis penggunaan software QGIS untuk analisis spasial dan pembuatan layout peta yang profesional.",
    category: "Modul",
    icon: Book,
    color: "bg-rose-500",
    fileSize: "8.7 MB",
    fileType: "PDF",
    fileName: "panduan-penggunaan-software-qgis.pdf",
  },
  {
    id: "ref-6",
    title: "Kumpulan Simbol Peta RBI",
    description: "Referensi standar simbol yang digunakan dalam Peta Rupabumi Indonesia (RBI) untuk konsistensi visual.",
    category: "Dokumen",
    icon: FileText,
    color: "bg-indigo-500",
    fileSize: "2.5 MB",
    fileType: "PDF",
    fileName: "kumpulan-simbol-peta-rbi.pdf",
  },
];
