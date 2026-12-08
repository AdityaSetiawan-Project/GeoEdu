"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Trophy, User } from "lucide-react";
import { supabase } from "@/lib/supabase";

const STORAGE_KEY = "geoedu_player_name";

interface ScoreSubmitCardProps {
  gameType: "geoquiz" | "tebak-provinsi" | "cocokkan-istilah";
  score: number;
  accuracy: number;
  maxStreak?: number | null;
  accentColor?: "primary" | "secondary" | "tertiary";
}

const ACCENT_BUTTON_CLASSES: Record<"primary" | "secondary" | "tertiary", string> = {
  primary: "bg-primary hover:bg-primary-container text-white",
  secondary: "bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed text-white",
  tertiary: "bg-tertiary hover:bg-tertiary-container text-white",
};

export default function ScoreSubmitCard({
  gameType,
  score,
  accuracy,
  maxStreak = null,
  accentColor = "primary",
}: ScoreSubmitCardProps) {
  const [playerName, setPlayerName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedName = window.localStorage.getItem(STORAGE_KEY);
    if (savedName) {
      setPlayerName(savedName);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isSaved) return;

    const trimmedName = playerName.trim();
    if (!trimmedName) {
      setErrorMessage("Silakan masukkan namamu terlebih dahulu agar tercatat di leaderboard.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, trimmedName);
      }

      const { error } = await supabase.from("game_scores").insert({
        game_type: gameType,
        player_name: trimmedName,
        score,
        accuracy,
        max_streak: maxStreak,
      });

      if (error) throw error;
      setIsSaved(true);
    } catch (err) {
      console.error("Gagal menyimpan skor:", err);
      setErrorMessage("Gagal menyimpan skor ke leaderboard. Coba lagi ya.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isSaved) {
    return (
      <div className="mb-8 rounded-2xl bg-green-50 border border-green-200 p-5 text-center">
        <div className="inline-flex items-center gap-2 text-green-700 font-semibold text-sm mb-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>
            Skor atas nama <strong>{playerName.trim()}</strong> berhasil masuk ke leaderboard!
          </span>
        </div>
        <div>
          <Link
            href="/game/leaderboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mt-1"
          >
            <Trophy className="w-3.5 h-3.5" />
            Lihat Papan Peringkat →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-2xl bg-surface-container-low border border-surface-variant p-5 text-left"
    >
      <div className="flex items-center gap-2 mb-2">
        <Trophy className="w-4 h-4 text-tertiary" />
        <h3 className="font-heading font-bold text-sm text-on-surface">
          Masukkan Nama untuk Leaderboard
        </h3>
      </div>
      <p className="text-xs text-on-surface-variant mb-4">
        Catat skormu ke papan peringkat GeoEdu tanpa perlu login.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <User className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={playerName}
            onChange={(e) => {
              setPlayerName(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
            placeholder="Tulis nama atau panggilanmu..."
            maxLength={40}
            disabled={isSaving}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm text-on-surface placeholder:text-on-surface-variant/60"
          />
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 whitespace-nowrap ${ACCENT_BUTTON_CLASSES[accentColor]}`}
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <span>Simpan Skor</span>
          )}
        </button>
      </div>

      {errorMessage && (
        <p className="text-xs text-error mt-2 font-medium">{errorMessage}</p>
      )}
    </form>
  );
}
