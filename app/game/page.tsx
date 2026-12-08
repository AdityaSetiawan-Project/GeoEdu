"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Gamepad2, Trophy, Sparkles, Medal, MapPin, Brain, Puzzle } from "lucide-react";
import GameCard from "@/components/ui/GameCard";
import { gameList } from "@/data/gameData";
import { supabase } from "@/lib/supabase";

type ScoreEntry = {
  id: string;
  player_name: string;
  score: number;
  accuracy: number | null;
  created_at: string;
};



export default function GamePage() {
  const [geoquizScores, setGeoquizScores] = useState<ScoreEntry[]>([]);
  const [tebakProvinsiScores, setTebakProvinsiScores] = useState<ScoreEntry[]>([]);
  const [cocokkanIstilahScores, setCocokkanIstilahScores] = useState<ScoreEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const fetchScores = async () => {
      setIsLoading(true);
      try {
        const fetchGameScores = async (gameType: string) => {
          const { data, error } = await supabase
            .from("game_scores")
            .select("*")
            .eq("game_type", gameType)
            .order("score", { ascending: false })
            .limit(5);
          if (error) throw error;
          return data || [];
        };

        const [geoData, tebakData, cocokkanData] = await Promise.all([
          fetchGameScores("geoquiz"),
          fetchGameScores("tebak-provinsi"),
          fetchGameScores("cocokkan-istilah"),
        ]);

        setGeoquizScores(geoData);
        setTebakProvinsiScores(tebakData);
        setCocokkanIstilahScores(cocokkanData);
      } catch (error) {
        console.error("Error fetching leaderboards:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchScores();
  }, []);



  return (
    <div className="flex flex-col min-h-screen bg-surface">
      {/* Hero Section */}
      <section className="relative bg-primary topo-pattern text-white py-20 md:py-28 overflow-hidden border-b border-primary-container">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/90"></div>
        <div className="absolute top-10 left-10 w-20 h-20 bg-secondary/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-10 right-20 w-32 h-32 bg-tertiary/10 rounded-full blur-xl animate-pulse delay-700"></div>
        <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-primary-fixed/10 rounded-full blur-lg animate-pulse delay-300"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-secondary/20 text-secondary-fixed px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-secondary/20">
            <Gamepad2 className="w-4 h-4" />
            Belajar Sambil Bermain
          </div>
          <h1 className="font-heading text-4xl md:text-6xl font-extrabold mb-6 tracking-tight leading-tight">
            Arena <span className="text-secondary-fixed">Game Geospasial</span>
          </h1>
          <p className="text-primary-fixed-dim text-lg md:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
            Uji pengetahuan geospasialmu melalui permainan interaktif yang seru.
            Tebak lokasi, jawab kuis, dan kuasai istilah GIS!
          </p>

          <div className="flex flex-wrap justify-center gap-8 mt-10">
            <div className="flex items-center gap-3 bg-primary-container/50 px-5 py-3 rounded-2xl border border-primary-fixed/10">
              <Trophy className="w-5 h-5 text-tertiary-fixed" />
              <div className="text-left">
                <p className="text-xs text-primary-fixed-dim">Game</p>
                <p className="font-heading font-bold text-white text-lg">3</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-primary-container/50 px-5 py-3 rounded-2xl border border-primary-fixed/10">
              <Sparkles className="w-5 h-5 text-secondary-fixed" />
              <div className="text-left">
                <p className="text-xs text-primary-fixed-dim">Soal</p>
                <p className="font-heading font-bold text-white text-lg">30+</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-primary-container/50 px-5 py-3 rounded-2xl border border-primary-fixed/10">
              <Gamepad2 className="w-5 h-5 text-primary-fixed" />
              <div className="text-left">
                <p className="text-xs text-primary-fixed-dim">Provinsi</p>
                <p className="font-heading font-bold text-white text-lg">34</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Game Grid */}
      <section className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-on-surface mb-4">
              Pilih Game
            </h2>
            <p className="text-on-surface-variant max-w-xl mx-auto">
              Pilih salah satu game di bawah ini untuk memulai petualangan
              belajar geospasial yang menyenangkan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {gameList.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </div>
      </section>

      {/* Leaderboard Section */}
      <section className="py-16 bg-surface-container-low border-t border-surface-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 bg-tertiary/10 text-tertiary px-3 py-1.5 rounded-full text-xs font-bold mb-3 border border-tertiary/20 uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5" />
                Top 5 Scores
              </div>
              <h2 className="font-heading text-3xl font-bold text-on-surface">
                Papan Peringkat
              </h2>
              <p className="text-on-surface-variant mt-1 text-sm">
                Daftar pencetak skor tertinggi. Tunjukkan kemampuanmu dan rebut posisi puncak!
              </p>
            </div>
            <Link
              href="/game/leaderboard"
              className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline flex-shrink-0"
            >
              Lihat semua →
            </Link>
          </div>

          {/* 3 Leaderboard Cards */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(
                [
                  {
                    key: "tebak-provinsi",
                    label: "Tebak Provinsi",
                    icon: <MapPin className="w-4 h-4" />,
                    scores: tebakProvinsiScores,
                    color: "text-primary",
                    bg: "bg-primary/10",
                  },
                  {
                    key: "geoquiz",
                    label: "GeoQuiz Challenge",
                    icon: <Brain className="w-4 h-4" />,
                    scores: geoquizScores,
                    color: "text-secondary",
                    bg: "bg-secondary/10",
                  },
                  {
                    key: "cocokkan-istilah",
                    label: "Cocokkan Istilah",
                    icon: <Puzzle className="w-4 h-4" />,
                    scores: cocokkanIstilahScores,
                    color: "text-tertiary",
                    bg: "bg-tertiary/10",
                  },
                ] as const
              ).map(({ label, icon, scores, color, bg }) => (
                <div
                  key={label}
                  className="bg-surface-container-lowest rounded-3xl border border-surface-variant shadow-sm overflow-hidden"
                >
                  {/* Card Header */}
                  <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-variant">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${bg} ${color}`}>
                      {icon}
                    </div>
                    <div>
                      <p className="font-semibold text-on-surface text-sm">{label}</p>
                      <p className="text-xs text-on-surface-variant">Top 5 pemain</p>
                    </div>
                  </div>

                  {/* Rows */}
                  {scores.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Trophy className="w-8 h-8 text-surface-variant mb-2" />
                      <p className="text-on-surface-variant text-sm font-medium">Belum ada skor</p>
                      <p className="text-xs text-on-surface-variant mt-1">Jadilah yang pertama!</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-surface-variant">
                      {scores.map((entry, index) => (
                        <div
                          key={entry.id}
                          className={`flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-container-low ${index === 0 ? "bg-amber-50/60" :
                              index === 1 ? "bg-slate-50/60" :
                                index === 2 ? "bg-orange-50/40" : ""
                            }`}
                        >
                          {/* Medal / Rank */}
                          <div className="w-7 flex-shrink-0 flex justify-center">
                            {index === 0 ? <Medal className="w-6 h-6 text-yellow-500" /> :
                              index === 1 ? <Medal className="w-5 h-5 text-slate-400" /> :
                                index === 2 ? <Medal className="w-5 h-5 text-orange-400" /> :
                                  <span className="font-heading font-black text-sm text-on-surface-variant/40">#{index + 1}</span>}
                          </div>

                          {/* Avatar */}
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${bg} ${color}`}>
                            {entry.player_name.slice(0, 2).toUpperCase()}
                          </div>

                          {/* Name & Date */}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-on-surface text-xs truncate">{entry.player_name}</p>
                            <p className="text-xs text-on-surface-variant">
                              {new Date(entry.created_at).toLocaleDateString("id-ID", {
                                day: "numeric", month: "short", year: "numeric",
                              })}
                            </p>
                          </div>

                          {/* Score */}
                          <div className="text-right flex-shrink-0">
                            <p className={`font-heading font-extrabold text-base leading-none ${index === 0 ? "text-yellow-600" :
                                index === 1 ? "text-slate-500" :
                                  index === 2 ? "text-orange-500" :
                                    "text-on-surface-variant"
                              }`}>
                              {entry.score.toLocaleString("id-ID")}
                            </p>
                            {entry.accuracy !== null && (
                              <p className="text-xs text-on-surface-variant mt-0.5">
                                {Math.round(entry.accuracy)}% akurasi
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
