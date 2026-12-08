"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Loader2, Eye, EyeOff, ArrowLeft } from "lucide-react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const urlError = searchParams.get("error") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(urlError);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (isMounted && session) {
          setHasValidSession(true);
        }
      } catch {
        // Session check failed; handled by hasValidSession remaining false
      } finally {
        if (isMounted) {
          setCheckingSession(false);
        }
      }
    };

    verifySession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, session: Session | null) => {
        if (!isMounted) return;
        if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
          setHasValidSession(true);
          setCheckingSession(false);
          setErrorMessage("");
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (password.length < 6) {
      setErrorMessage("Password baru minimal harus terdiri dari 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setErrorMessage(
          error.message.toLowerCase().includes("same password")
            ? "Password baru tidak boleh sama dengan password sebelumnya."
            : error.message
        );
        setLoading(false);
        return;
      }

      // Akhiri sesi recovery agar pengguna masuk kembali dengan password baru
      await supabase.auth.signOut();

      router.push(
        "/login?message=" +
          encodeURIComponent(
            "Password berhasil diperbarui! Silakan masuk dengan password baru Anda."
          )
      );
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan saat memperbarui password";
      setErrorMessage(message);
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="w-full max-w-md bg-surface-container-low p-8 rounded-3xl border border-surface-variant shadow-lg text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
        <p className="text-on-surface-variant text-sm">Memverifikasi sesi reset password...</p>
      </div>
    );
  }

  if (!hasValidSession) {
    return (
      <div className="w-full max-w-md bg-surface-container-low p-8 rounded-3xl border border-surface-variant shadow-lg">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-primary mb-2">Tautan Tidak Valid</h1>
          <p className="text-on-surface-variant text-sm">
            Sesi reset password tidak ditemukan atau tautan sudah kedaluwarsa.
          </p>
        </div>

        <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-error text-sm mb-6">
          {errorMessage || "Silakan minta tautan reset password baru melalui halaman Lupa Password."}
        </div>

        <Link
          href="/forgot-password"
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 px-4 rounded-xl transition-colors shadow-sm shadow-primary/20 flex items-center justify-center"
        >
          Minta Tautan Reset Baru
        </Link>

        <div className="mt-6 text-center text-sm text-on-surface-variant">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-primary font-medium hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke halaman masuk</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-surface-container-low p-8 rounded-3xl border border-surface-variant shadow-lg">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Atur Password Baru</h1>
        <p className="text-on-surface-variant text-sm">
          Buat password baru untuk akun GeoEdu Anda
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-on-surface mb-2" htmlFor="password">
            Password Baru
          </label>
          <div className="relative">
            <input
              id="password"
              className="w-full px-4 py-3 pr-12 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••• (Min. 6 karakter)"
              required
              minLength={6}
              type={showPassword ? "text" : "password"}
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-1"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label
            className="block text-sm font-medium text-on-surface mb-2"
            htmlFor="confirmPassword"
          >
            Konfirmasi Password Baru
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              className="w-full px-4 py-3 pr-12 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              type={showConfirmPassword ? "text" : "password"}
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-1"
              aria-label={showConfirmPassword ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"}
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-error text-sm">
            {errorMessage}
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
              <span>Menyimpan...</span>
            </>
          ) : (
            <span>Simpan Password Baru</span>
          )}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <Suspense fallback={<div className="text-on-surface-variant">Memuat...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
