"use client";

import Link from "next/link";
import { Globe } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  // Sembunyikan footer di halaman chatbot untuk tampilan layar penuh
  if (pathname === "/geochat" || pathname?.startsWith("/geochat/")) {
    return null;
  }

  return (
    <footer className="bg-primary text-primary-fixed-dim pt-12 pb-8 border-t border-primary-container">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4 group inline-flex">
              <div className="p-1.5 rounded-lg bg-secondary/20 text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                <Globe className="h-6 w-6" />
              </div>
              <span className="font-heading font-bold text-xl text-white tracking-tight">GeoEdu</span>
            </Link>
            <p className="text-sm">
              Portal pembelajaran geospasial interaktif untuk siswa Indonesia. Jelajahi dunia pemetaan, sistem informasi geografis, dan teknologi lokasi.
            </p>
          </div>
          
          <div>
            <h4 className="font-heading font-semibold text-white mb-4">Materi</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/materi/pengertian-geospasial" className="hover:text-secondary-fixed transition-colors">Dasar Geospasial</Link></li>
              <li><Link href="/materi/gis" className="hover:text-secondary-fixed transition-colors">Sistem Informasi Geografis</Link></li>
              <li><Link href="/materi/peta-dan-komponennya" className="hover:text-secondary-fixed transition-colors">Pemetaan</Link></li>
              <li><Link href="/materi/gps-teknologi-lokasi" className="hover:text-secondary-fixed transition-colors">Teknologi Lokasi</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white mb-4">Fitur</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/game" className="hover:text-secondary-fixed transition-colors">Game Interaktif</Link></li>
              <li><Link href="/kuis" className="hover:text-secondary-fixed transition-colors">Kuis Pintar</Link></li>
              <li><Link href="/geochat" className="hover:text-secondary-fixed transition-colors">GeoChat AI</Link></li>
              <li><Link href="/referensi" className="hover:text-secondary-fixed transition-colors">Referensi Akademik</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white mb-4">Kontak</h4>
            <ul className="space-y-2 text-sm">
              <li>Email: halo@geoedu.id</li>
              <li>Instagram: @geoedu.id</li>
              <li>Jakarta, Indonesia</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-primary-container pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} GeoEdu.{" "}
            <Link
              href="/admin/materi"
              prefetch={false}
              className="hover:text-white transition-colors"
            >
              Hak cipta dilindungi.
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link href="#" className="hover:text-white transition-colors">Kebijakan Privasi</Link>
            <Link href="#" className="hover:text-white transition-colors">Syarat & Ketentuan</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
