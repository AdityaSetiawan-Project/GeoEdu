"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";

function ForgotPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlError = searchParams.get("error") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(urlError);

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
      const response = await fetch("/api/auth/direct-reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data: { success?: boolean; error?: string } = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || "Gagal memperbarui password.");
        setLoading(false);
        return;
      }

      router.push(
        "/login?message=" +
          encodeURIComponent(
            "Password berhasil diperbarui! Silakan masuk dengan password baru Anda."
          )
      );
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan saat memperbarui password.";
      setErrorMessage(message);
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-surface-container-low p-8 rounded-3xl border border-surface-variant shadow-lg">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Ganti Password</h1>
        <p className="text-on-surface-variant text-sm">
          Masukkan email akun Anda beserta password baru untuk langsung mengubahnya
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-on-surface mb-2" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            required
            type="email"
            disabled={loading}
          />
        </div>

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
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan konfirmasi password"
                  : "Tampilkan konfirmasi password"
              }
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
            <span>Ubah Password</span>
          )}
        </button>
      </form>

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

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <Suspense fallback={<div className="text-on-surface-variant">Memuat...</div>}>
        <ForgotPasswordForm />
      </Suspense>
    </div>
  );
}
