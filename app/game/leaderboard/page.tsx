"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trophy, Medal, MapPin, Brain, Puzzle } from "lucide-react";
import { supabase } from "@/lib/supabase";

type ScoreEntry = {
  id: string;
  player_name: string;
  score: number;
  accuracy: number | null;
  created_at: string;
};

export default function LeaderboardPage() {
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

  const renderLeaderboard = (title: string, icon: React.ReactNode, scores: ScoreEntry[], colorClass: string) => {
    return (
      <div className="bg-surface-container-lowest rounded-3xl p-6 md:p-8 border border-surface-variant shadow-sm flex flex-col h-full hover:shadow-md transition-shadow">
        <div className={`flex items-center gap-3 mb-6 pb-4 border-b border-surface-variant`}>
          <div className={`p-3 rounded-2xl text-white ${colorClass} shadow-inner`}>
            {icon}
          </div>
          <h3 className="font-heading text-xl md:text-2xl font-bold text-on-surface">{title}</h3>
        </div>
        
        {isLoading ? (
          <div className="flex-grow flex items-center justify-center py-12">
            <div className="animate-spin w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full"></div>
          </div>
        ) : scores.length === 0 ? (
          <div className="flex-grow flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mb-4">
              <Trophy className="w-8 h-8 text-surface-variant" />
            </div>
            <p className="text-on-surface-variant font-medium text-lg">Belum ada skor</p>
            <p className="text-sm text-on-surface-variant mt-1">Jadilah yang pertama mencetak rekor!</p>
          </div>
        ) : (
          <div className="flex-grow flex flex-col gap-3">
            {scores.map((score, index) => (
              <div 
                key={score.id} 
                className={`flex items-center justify-between p-4 rounded-2xl transition-all hover:scale-[1.02] ${
                  index === 0 ? "bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200 shadow-sm" :
                  index === 1 ? "bg-gradient-to-r from-slate-50 to-gray-50 border border-slate-200" :
                  index === 2 ? "bg-gradient-to-r from-orange-50 to-amber-50/50 border border-orange-200" :
                  "bg-surface-container-lowest border border-surface-variant hover:bg-surface-container-low"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 flex justify-center">
                    {index === 0 ? <Medal className="w-8 h-8 text-yellow-500 drop-shadow-sm" /> :
                     index === 1 ? <Medal className="w-7 h-7 text-slate-400 drop-shadow-sm" /> :
                     index === 2 ? <Medal className="w-7 h-7 text-orange-400 drop-shadow-sm" /> :
                     <span className="font-heading font-black text-xl text-on-surface-variant/50">#{index + 1}</span>}
                  </div>
                  <div>
                    <p className={`font-bold text-sm md:text-base line-clamp-1 ${index < 3 ? "text-on-surface" : "text-on-surface-variant"}`}>
                      {score.player_name}
                    </p>
                    <p className="text-xs text-on-surface-variant/80 font-medium">
                      {new Date(score.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-heading font-black text-xl md:text-2xl leading-none ${
                    index === 0 ? "text-yellow-600" :
                    index === 1 ? "text-slate-600" :
                    index === 2 ? "text-orange-600" :
                    "text-on-surface-variant"
                  }`}>
                    {score.score.toLocaleString('id-ID')}
                  </p>
                  {score.accuracy !== null && (
                    <p className={`text-xs font-bold px-2 py-0.5 rounded-full inline-block mt-1 ${
                      index < 3 ? "bg-white/50 text-on-surface" : "bg-surface-container text-on-surface-variant"
                    }`}>
                      {Math.round(score.accuracy)}% Akurasi
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-surface pb-24">
      {/* Header */}
      <div className="bg-primary topo-pattern text-white py-16 md:py-20 border-b border-primary-container relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/90"></div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-20 w-48 h-48 bg-tertiary/20 rounded-full blur-2xl"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link
            href="/game"
            className="inline-flex items-center gap-2 text-primary-fixed-dim hover:text-white transition-colors text-sm font-bold mb-10 bg-primary-container/30 px-5 py-2.5 rounded-full border border-primary-container/50 hover:bg-primary-container/80 backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Arena
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-secondary/20 text-secondary-fixed px-3 py-1.5 rounded-full text-xs font-bold mb-4 border border-secondary/20 uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5" />
                Top 5 Scores
              </div>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold flex items-center gap-4 tracking-tight leading-tight">
                Papan Peringkat
              </h1>
              <p className="text-primary-fixed-dim mt-4 max-w-2xl text-lg md:text-xl leading-relaxed">
                Daftar pencetak skor tertinggi dari seluruh penjuru Nusantara. 
                Tunjukkan kemampuanmu dan rebut posisi puncak!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {renderLeaderboard("Tebak Provinsi", <MapPin className="w-6 h-6" />, tebakProvinsiScores, "bg-primary")}
          {renderLeaderboard("GeoQuiz Challenge", <Brain className="w-6 h-6" />, geoquizScores, "bg-secondary")}
          {renderLeaderboard("Cocokkan Istilah", <Puzzle className="w-6 h-6" />, cocokkanIstilahScores, "bg-tertiary")}
        </div>
      </div>
    </div>
  );
}
