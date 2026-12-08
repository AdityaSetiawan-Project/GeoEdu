"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Link2,
  RotateCcw,
  Star,
  Timer,
  CheckCircle2,
  Target,
  Zap,
  Trophy,
} from "lucide-react";
import { matchingPairsPool } from "@/data/gameData";
import ScoreSubmitCard from "@/components/ui/ScoreSubmitCard";

type GameState = "idle" | "playing" | "result";

const PAIRS_PER_ROUND = 8;
const GAME_TIME = 90;
const SCORE_PER_MATCH = 100;
const TIME_BONUS_MULTIPLIER = 2;

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

interface TermItem {
  id: number;
  text: string;
  type: "term" | "definition";
  pairId: number;
  matched: boolean;
}

export default function CocokkanIstilahPage() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [items, setItems] = useState<TermItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<TermItem | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [attempts, setAttempts] = useState(0);
  const [wrongPair, setWrongPair] = useState<{
    term: number;
    def: number;
  } | null>(null);
  const [justMatched, setJustMatched] = useState<number | null>(null);

  // Timer
  useEffect(() => {
    if (gameState !== "playing") return;
    if (timeLeft <= 0) {
      setGameState("result");
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [gameState, timeLeft]);

  // Check win condition
  useEffect(() => {
    if (gameState === "playing" && matchedPairs.size === PAIRS_PER_ROUND) {
      setTimeout(() => setGameState("result"), 600);
    }
  }, [gameState, matchedPairs]);

  const startGame = useCallback(() => {
    const selectedPairs = shuffleArray(matchingPairsPool).slice(
      0,
      PAIRS_PER_ROUND
    );

    const terms: TermItem[] = selectedPairs.map((p) => ({
      id: p.id * 2 - 1,
      text: p.term,
      type: "term" as const,
      pairId: p.id,
      matched: false,
    }));
    const definitions: TermItem[] = selectedPairs.map((p) => ({
      id: p.id * 2,
      text: p.definition,
      type: "definition" as const,
      pairId: p.id,
      matched: false,
    }));

    setItems([...shuffleArray(terms), ...shuffleArray(definitions)]);
    setSelectedItem(null);
    setMatchedPairs(new Set());
    setScore(0);
    setTimeLeft(GAME_TIME);
    setAttempts(0);
    setWrongPair(null);
    setJustMatched(null);
    setGameState("playing");
  }, []);

  const handleItemClick = useCallback(
    (item: TermItem) => {
      if (gameState !== "playing" || item.matched) return;

      setWrongPair(null);

      if (!selectedItem) {
        setSelectedItem(item);
        return;
      }

      if (selectedItem.id === item.id) {
        setSelectedItem(null);
        return;
      }

      if (selectedItem.type === item.type) {
        setSelectedItem(item);
        return;
      }

      setAttempts((a) => a + 1);

      if (selectedItem.pairId === item.pairId) {
        const newMatched = new Set(matchedPairs);
        newMatched.add(item.pairId);
        setMatchedPairs(newMatched);
        setScore(
          (s) =>
            s +
            SCORE_PER_MATCH +
            Math.round(
              (timeLeft / GAME_TIME) *
              SCORE_PER_MATCH *
              TIME_BONUS_MULTIPLIER *
              0.3
            )
        );

        setItems((prev) =>
          prev.map((it) =>
            it.pairId === item.pairId ? { ...it, matched: true } : it
          )
        );

        setJustMatched(item.pairId);
        setTimeout(() => setJustMatched(null), 600);
        setSelectedItem(null);
      } else {
        const termId =
          selectedItem.type === "term" ? selectedItem.id : item.id;
        const defId =
          selectedItem.type === "definition" ? selectedItem.id : item.id;
        setWrongPair({ term: termId, def: defId });
        setTimeout(() => setWrongPair(null), 800);
        setSelectedItem(null);
      }
    },
    [gameState, selectedItem, matchedPairs, timeLeft]
  );

  const getStars = () => {
    if (matchedPairs.size < PAIRS_PER_ROUND)
      return matchedPairs.size > 0 ? 1 : 0;
    const accuracy = PAIRS_PER_ROUND / Math.max(attempts, 1);
    if (accuracy >= 0.8) return 3;
    if (accuracy >= 0.5) return 2;
    return 1;
  };

  const getPerformanceLabel = () => {
    if (matchedPairs.size < PAIRS_PER_ROUND) return "Waktu Habis! ⏰";
    const stars = getStars();
    if (stars === 3) return "Sempurna! 🌟";
    if (stars === 2) return "Hebat! 👏";
    return "Bagus! 👍";
  };

  const getItemClass = (item: TermItem) => {
    if (item.matched) {
      if (justMatched === item.pairId)
        return "bg-green-100 border-green-400 text-green-800 scale-105 shadow-lg";
      return "bg-green-50 border-green-300 text-green-700 opacity-60";
    }
    if (
      wrongPair &&
      (item.id === wrongPair.term || item.id === wrongPair.def)
    ) {
      return "bg-red-50 border-red-400 text-red-800 animate-shake";
    }
    if (selectedItem?.id === item.id) {
      return item.type === "term"
        ? "bg-primary/10 border-primary text-primary ring-2 ring-primary/30 shadow-md"
        : "bg-secondary/10 border-secondary text-secondary ring-2 ring-secondary/30 shadow-md";
    }
    return item.type === "term"
      ? "bg-surface-container-lowest border-surface-variant hover:border-primary hover:bg-primary/5 cursor-pointer"
      : "bg-surface-container-lowest border-surface-variant hover:border-secondary hover:bg-secondary/5 cursor-pointer";
  };

  const terms = items.filter((i) => i.type === "term");
  const definitions = items.filter((i) => i.type === "definition");

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <div className="bg-primary text-white py-4 border-b border-primary-container">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link
            href="/game"
            className="flex items-center gap-2 text-primary-fixed-dim hover:text-white transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Link>
          <h1 className="font-heading font-bold text-lg flex items-center gap-2">
            <Link2 className="w-5 h-5 text-tertiary-fixed" />
            Cocokkan Istilah
          </h1>
          <div className="w-20"></div>
        </div>
      </div>

      {/* Shake animation */}
      <style jsx global>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-6px);
          }
          40% {
            transform: translateX(6px);
          }
          60% {
            transform: translateX(-4px);
          }
          80% {
            transform: translateX(4px);
          }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>

      {/* IDLE */}
      {gameState === "idle" && (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="bg-surface-container-lowest rounded-3xl p-10 md:p-14 border border-surface-variant shadow-sm">
            <div className="w-20 h-20 bg-tertiary-fixed text-on-tertiary-fixed rounded-3xl flex items-center justify-center mx-auto mb-8">
              <Link2 className="w-10 h-10" />
            </div>
            <h2 className="font-heading text-3xl font-extrabold text-on-surface mb-4">
              Cocokkan Istilah
            </h2>
            <p className="text-on-surface-variant text-lg mb-8 max-w-lg mx-auto leading-relaxed">
              Pasangkan istilah geospasial dengan definisinya yang benar. Klik
              satu istilah di kolom kiri, lalu klik definisi yang sesuai di
              kolom kanan. Semakin cepat dan akurat, semakin tinggi skor!
            </p>
            <div className="flex flex-wrap justify-center gap-6 mb-10 text-sm">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Target className="w-4 h-4 text-primary" />
                <span>{PAIRS_PER_ROUND} pasang</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Timer className="w-4 h-4 text-secondary" />
                <span>{formatTime(GAME_TIME)}</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Zap className="w-4 h-4 text-tertiary" />
                <span>Bonus waktu</span>
              </div>
            </div>
            <button
              onClick={startGame}
              className="px-10 py-4 text-base font-bold text-white bg-tertiary hover:bg-tertiary-container rounded-full transition-all shadow-lg hover:shadow-xl"
            >
              Mulai Bermain
            </button>
          </div>
        </div>
      )}

      {/* PLAYING */}
      {gameState === "playing" && (
        <div className="max-w-6xl mx-auto px-4 py-6">
          {/* Stats Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-surface-container-lowest rounded-xl px-4 py-2 border border-surface-variant">
                <span className="text-xs text-on-surface-variant">
                  Pasangan
                </span>
                <p className="font-heading font-bold text-on-surface">
                  {matchedPairs.size}/{PAIRS_PER_ROUND}
                </p>
              </div>
              <div className="bg-surface-container-lowest rounded-xl px-4 py-2 border border-surface-variant">
                <span className="text-xs text-on-surface-variant">Skor</span>
                <p className="font-heading font-bold text-secondary">{score}</p>
              </div>
              <div className="bg-surface-container-lowest rounded-xl px-4 py-2 border border-surface-variant">
                <span className="text-xs text-on-surface-variant">
                  Percobaan
                </span>
                <p className="font-heading font-bold text-on-surface">
                  {attempts}
                </p>
              </div>
            </div>

            {/* Timer */}
            <div
              className={`rounded-xl px-4 py-2 border font-heading font-bold text-lg min-w-[90px] text-center ${timeLeft <= 15
                  ? "bg-error/10 border-error/30 text-error animate-pulse"
                  : "bg-surface-container-lowest border-surface-variant text-on-surface"
                }`}
            >
              <span className="text-xs font-normal text-on-surface-variant block">
                Waktu
              </span>
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-surface-variant rounded-full h-2 overflow-hidden mb-8">
            <div
              className="bg-tertiary h-full rounded-full transition-all duration-500"
              style={{
                width: `${(matchedPairs.size / PAIRS_PER_ROUND) * 100}%`,
              }}
            ></div>
          </div>

          {/* Instruction */}
          <div className="text-center mb-6">
            <p className="text-sm text-on-surface-variant">
              {selectedItem
                ? selectedItem.type === "term"
                  ? `Klik definisi yang sesuai dengan "${selectedItem.text}"`
                  : "Klik istilah yang sesuai dengan definisi yang dipilih"
                : "Klik istilah atau definisi untuk memulai mencocokkan"}
            </p>
          </div>

          {/* Matching Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Terms Column */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-primary"></div>
                <h3 className="font-heading font-bold text-on-surface text-sm uppercase tracking-wider">
                  Istilah
                </h3>
              </div>
              <div className="space-y-3">
                {terms.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    disabled={item.matched}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 font-medium text-sm ${getItemClass(item)}`}
                  >
                    <div className="flex items-center gap-3">
                      {item.matched ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-current flex-shrink-0 opacity-40"></div>
                      )}
                      {item.text}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Definitions Column */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-secondary"></div>
                <h3 className="font-heading font-bold text-on-surface text-sm uppercase tracking-wider">
                  Definisi
                </h3>
              </div>
              <div className="space-y-3">
                {definitions.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    disabled={item.matched}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 text-sm ${getItemClass(item)}`}
                  >
                    <div className="flex items-center gap-3">
                      {item.matched ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-current flex-shrink-0 opacity-40"></div>
                      )}
                      {item.text}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESULT */}
      {gameState === "result" && (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="bg-surface-container-lowest rounded-3xl p-10 border border-surface-variant shadow-sm">
            {/* Stars */}
            <div className="flex justify-center gap-2 mb-6">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-12 h-12 transition-all ${s <= getStars()
                      ? "text-tertiary fill-tertiary drop-shadow-lg"
                      : "text-surface-variant"
                    }`}
                />
              ))}
            </div>
            <h2 className="font-heading text-3xl font-extrabold text-on-surface mb-2">
              {getPerformanceLabel()}
            </h2>
            <p className="text-5xl font-heading font-extrabold text-tertiary mb-2">
              {score}
            </p>
            <p className="text-on-surface-variant mb-6">poin total</p>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
                <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <p className="font-heading font-bold text-on-surface text-lg">
                  {matchedPairs.size}/{PAIRS_PER_ROUND}
                </p>
                <p className="text-xs text-on-surface-variant">Cocok</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
                <Target className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="font-heading font-bold text-on-surface text-lg">
                  {attempts}
                </p>
                <p className="text-xs text-on-surface-variant">Percobaan</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
                <Trophy className="w-5 h-5 text-tertiary mx-auto mb-1" />
                <p className="font-heading font-bold text-on-surface text-lg">
                  {attempts > 0
                    ? Math.round((matchedPairs.size / attempts) * 100)
                    : 0}
                  %
                </p>
                <p className="text-xs text-on-surface-variant">Akurasi</p>
              </div>
            </div>

            {/* Simpan Skor ke Leaderboard */}
            <ScoreSubmitCard
              gameType="cocokkan-istilah"
              score={score}
              accuracy={
                attempts > 0
                  ? Math.round((matchedPairs.size / attempts) * 100)
                  : 100
              }
              accentColor="tertiary"
            />

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={startGame}
                className="px-8 py-3.5 text-sm font-bold text-white bg-tertiary hover:bg-tertiary-container rounded-full transition-colors shadow-md flex items-center gap-2 justify-center"
              >
                <RotateCcw className="w-4 h-4" />
                Main Lagi
              </button>
              <Link
                href="/game"
                className="px-8 py-3.5 text-sm font-bold text-on-surface bg-surface-container-low hover:bg-surface-container border border-surface-variant rounded-full transition-colors flex items-center gap-2 justify-center"
              >
                Game Lainnya
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}