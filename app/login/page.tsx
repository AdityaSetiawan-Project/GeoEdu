"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isUserAdmin } from "@/lib/auth/isAdmin";
import Link from "next/link";
import { Loader2, Lock, ArrowLeft } from "lucide-react";

function sanitizeAdminRedirect(rawRedirect: string | null): string {
  if (!rawRedirect) return "/admin/materi";
  if (rawRedirect.startsWith("/admin") && !rawRedirect.startsWith("//")) {
    return rawRedirect;
  }
  return "/admin/materi";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const rawRedirect = searchParams.get("redirect");
  const redirectTo = sanitizeAdminRedirect(rawRedirect);
  const urlMessage = searchParams.get("message") || "";
  const urlError = searchParams.get("error") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(urlError);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage(
          error.message === "Invalid login credentials"
            ? "Email atau password salah"
            : error.message
        );
        setLoading(false);
        return;
      }

      const admin = await isUserAdmin(supabase, data.user);
      if (!admin) {
        await supabase.auth.signOut();
        setErrorMessage("Akun ini tidak memiliki akses ke Dashboard Admin.");
        setLoading(false);
        return;
      }

      // Login admin berhasil! Event onAuthStateChange langsung terpanggil di browser,
      // sehingga AuthProvider dan Navbar otomatis update seketika tanpa refresh.
      router.push(redirectTo);
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Terjadi kesalahan saat masuk";
      setErrorMessage(message);
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-surface-container-low p-8 rounded-3xl border border-surface-variant shadow-lg">
      <div className="text-center mb-8">
        <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold text-primary mb-2">Login Admin GeoEdu</h1>
        <p className="text-on-surface-variant text-sm">
          Masuk dengan akun administrator untuk menambah atau mengedit konten
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-on-surface mb-2" htmlFor="email">
            Email Admin
          </label>
          <input
            id="email"
            className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@email.com"
            required
            type="email"
            disabled={loading}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-on-surface" htmlFor="password">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-sm text-primary font-medium hover:underline"
            >
              Lupa password?
            </Link>
          </div>
          <input
            id="password"
            className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            type="password"
            disabled={loading}
          />
        </div>

        {rawRedirect && !errorMessage && (
          <div className="p-4 bg-secondary/10 border border-secondary/20 rounded-xl text-on-surface-variant text-sm">
            Silakan login sebagai admin terlebih dahulu untuk mengakses Dashboard Admin.
          </div>
        )}

        {errorMessage && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-error text-sm">
            {errorMessage}
          </div>
        )}

        {urlMessage && !errorMessage && (
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary text-sm">
            {urlMessage}
          </div>
        )}

        <button
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 px-4 rounded-xl transition-colors shadow-sm shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-60"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk sebagai Admin</span>
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-primary font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <Suspense fallback={<div className="text-on-surface-variant">Memuat...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
