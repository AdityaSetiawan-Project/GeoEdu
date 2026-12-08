import Link from "next/link";
import { BookOpen, Gamepad2, Brain, MessageSquare } from "lucide-react";
import MateriCard from "@/components/ui/MateriCard";
import { createClient } from "@/lib/supabase/server";
import { getMateriList } from "@/lib/services/materiService";

export default async function Home() {
  const supabase = createClient();
  const materiData = await getMateriList(supabase);
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-primary topo-pattern text-white py-24 md:py-32 overflow-hidden border-b border-primary-container">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/90"></div>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="font-heading text-4xl md:text-6xl font-extrabold mb-6 tracking-tight leading-tight">
            Jelajahi Dunia <span className="text-secondary-fixed">Geospasial!</span>
          </h1>
          <p className="text-primary-fixed-dim text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Portal pembelajaran interaktif untuk siswa Indonesia. Pahami pemetaan, GIS, dan teknologi lokasi melalui materi, kuis, dan game seru.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/materi"
              className="px-8 py-3.5 text-base font-bold text-white bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed rounded-full transition-all shadow-[0_0_20px_rgba(0,107,92,0.4)] hover:shadow-[0_0_30px_rgba(104,250,221,0.6)]"
            >
              Mulai Belajar
            </Link>
            <Link
              href="/kuis"
              className="px-8 py-3.5 text-base font-bold text-white bg-primary-container hover:bg-primary-fixed hover:text-on-primary-fixed rounded-full transition-colors border border-primary-fixed/20"
            >
              Coba Kuis
            </Link>
          </div>
        </div>
      </section>

      {/* Fitur Bento Grid */}
      <section className="py-24 bg-surface relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl font-bold text-on-surface mb-4">Fitur Pembelajaran</h2>
            <p className="text-on-surface-variant max-w-2xl mx-auto">
              Metode belajar interaktif yang dirancang khusus untuk membuat konsep geospasial mudah dipahami.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-surface-container-lowest p-8 rounded-3xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow group">
              <div className="w-14 h-14 bg-primary-fixed text-on-primary-fixed rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-xl font-bold text-on-surface mb-3">Materi Interaktif</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                Modul pembelajaran terstruktur pembagian level dari pemula hingga lanjutan.
              </p>
            </div>

            <div className="bg-surface-container-lowest p-8 rounded-3xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow group lg:translate-y-8">
              <div className="w-14 h-14 bg-secondary-fixed text-on-secondary-fixed rounded-2xl flex items-center justify-center mb-6 group-hover:bg-secondary group-hover:text-white transition-colors">
                <Brain className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-xl font-bold text-on-surface mb-3">Kuis Pintar</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                Uji pemahamanmu dengan kuis pilihan ganda yang dilengkapi pembahasan.
              </p>
            </div>

            <div className="bg-surface-container-lowest p-8 rounded-3xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow group">
              <div className="w-14 h-14 bg-tertiary-fixed text-on-tertiary-fixed rounded-2xl flex items-center justify-center mb-6 group-hover:bg-tertiary group-hover:text-white transition-colors">
                <Gamepad2 className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-xl font-bold text-on-surface mb-3">Game Seru</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                Belajar sambil bermain dengan tebak lokasi di atas peta interaktif.
              </p>
            </div>

            <div className="bg-surface-container-lowest p-8 rounded-3xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow group lg:translate-y-8">
              <div className="w-14 h-14 bg-primary-container text-on-primary-container rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary-fixed-dim group-hover:text-on-primary-fixed transition-colors">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-xl font-bold text-on-surface mb-3">GeoChat AI</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                Tanya asisten AI cerdas kapan saja saat kamu kesulitan memahami materi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Materi Preview */}
      <section className="py-24 bg-surface-container-low border-t border-surface-variant">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="max-w-2xl">
              <h2 className="font-heading text-3xl font-bold text-on-surface mb-4">Mulai dari mana?</h2>
              <p className="text-on-surface-variant">
                Pilih topik geospasial yang paling menarik buatmu. Kami menyarankan untuk memulai dari konsep dasar terlebih dahulu.
              </p>
            </div>
            <Link
              href="/materi"
              className="text-primary font-bold hover:text-secondary transition-colors inline-flex items-center gap-2 group"
            >
              Lihat Semua Materi
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {materiData.slice(0, 3).map((item) => (
              <MateriCard key={item.id} {...item} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 topo-pattern opacity-50"></div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="font-heading text-3xl md:text-5xl font-bold text-white mb-6">
            Siap Menjelajahi Bumi?
          </h2>
          <p className="text-primary-fixed-dim text-lg mb-10 max-w-xl mx-auto">
            Bergabung dengan ribuan pelajar lainnya dan jadilah ahli informasi spasial masa depan.
          </p>

        </div>
      </section>
    </div>
  );
}
