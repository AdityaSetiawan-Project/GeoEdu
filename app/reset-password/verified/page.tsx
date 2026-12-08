import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function ResetPasswordVerifiedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md bg-surface-container-low p-8 rounded-3xl border border-surface-variant shadow-lg text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <h1 className="text-2xl font-bold text-primary mb-2">
          Tautan Reset Terverifikasi
        </h1>
        <p className="text-on-surface-variant text-sm leading-relaxed mb-6">
          Permintaan reset password Anda sudah dikonfirmasi. Silakan{" "}
          <span className="font-semibold text-on-surface">
            kembali ke browser laptop Anda
          </span>{" "}
          — halaman di laptop akan otomatis membuka form untuk membuat password baru.
        </p>

        <div className="p-4 bg-surface-container-lowest border border-surface-variant rounded-xl text-xs text-on-surface-variant mb-6">
          Anda dapat menutup halaman ini di HP setelah halaman laptop berpindah ke form ubah password.
        </div>

        <Link
          href="/login"
          className="inline-block text-sm text-primary font-medium hover:underline"
        >
          Ke halaman masuk
        </Link>
      </div>
    </div>
  );
}
