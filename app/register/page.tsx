"use client";

import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md bg-surface-container-low p-8 rounded-3xl border border-surface-variant shadow-lg text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-primary mb-3">
          Pendaftaran Dinonaktifkan Sementara
        </h1>
        <p className="text-on-surface-variant text-sm leading-relaxed mb-8">
          Saat ini pengunjung tidak perlu membuat akun atau login untuk mengakses materi, game, kuis, GeoChat, dan referensi di GeoEdu. Login hanya diperlukan untuk administrator.
        </p>

        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 px-4 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/login"
            className="text-sm text-primary font-medium hover:underline py-2"
          >
            Login Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
