"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Brain,
  RotateCcw,
  Star,
  Timer,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Zap,
  Trophy,
  Target
} from "lucide-react";
import { quizQuestions } from "@/data/gameData";
import type { QuizQuestion } from "@/data/gameData";
import ScoreSubmitCard from "@/components/ui/ScoreSubmitCard";

type GameState = "idle" | "playing" | "feedback" | "result";

const TOTAL_QUESTIONS = 10;
const TIME_PER_QUESTION = 30;
const SCORE_CORRECT = 100;
const STREAK_BONUS = 25;

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function GeoQuizPage() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [history, setHistory] = useState<
    {
      question: string;
      correct: boolean;
      selectedAnswer: string;
      correctAnswer: string;
    }[]
  >([]);

  const currentQuestion = questions[currentIndex];

  // Timer
  useEffect(() => {
    if (gameState !== "playing") return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, timeLeft]);

  const startGame = useCallback(() => {
    const shuffled = shuffleArray(quizQuestions).slice(0, TOTAL_QUESTIONS);
    setQuestions(shuffled);
    setCurrentIndex(0);
    setScore(0);
    setTimeLeft(TIME_PER_QUESTION);
    setSelectedOption(null);
    setIsCorrect(null);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setHistory([]);
    setGameState("playing");
  }, []);

  const handleAnswer = useCallback(
    (optionIndex: number) => {
      if (gameState !== "playing" || !currentQuestion) return;

      const correct = optionIndex === currentQuestion.correctIndex;
      setSelectedOption(optionIndex);
      setIsCorrect(correct);

      if (correct) {
        const timeBonus = Math.round(
          (timeLeft / TIME_PER_QUESTION) * SCORE_CORRECT * 0.5
        );
        const streakBonus = streak >= 2 ? STREAK_BONUS * streak : 0;
        setScore((s) => s + SCORE_CORRECT + timeBonus + streakBonus);
        setStreak((s) => {
          const newStreak = s + 1;
          setMaxStreak((m) => Math.max(m, newStreak));
          return newStreak;
        });
        setCorrectCount((c) => c + 1);
      } else {
        setStreak(0);
      }

      setHistory((h) => [
        ...h,
        {
          question: currentQuestion.question,
          correct,
          selectedAnswer:
            optionIndex >= 0
              ? currentQuestion.options[optionIndex]
              : "Tidak menjawab",
          correctAnswer: currentQuestion.options[currentQuestion.correctIndex],
        },
      ]);

      setGameState("feedback");
    },
    [gameState, currentQuestion, timeLeft, streak]
  );

  const nextQuestion = useCallback(() => {
    if (currentIndex + 1 >= TOTAL_QUESTIONS) {
      setGameState("result");
    } else {
      setCurrentIndex((i) => i + 1);
      setTimeLeft(TIME_PER_QUESTION);
      setSelectedOption(null);
      setIsCorrect(null);
      setGameState("playing");
    }
  }, [currentIndex]);

  const getStars = () => {
    const pct = correctCount / TOTAL_QUESTIONS;
    if (pct >= 0.8) return 3;
    if (pct >= 0.5) return 2;
    if (pct >= 0.2) return 1;
    return 0;
  };

  const getPerformanceLabel = () => {
    const stars = getStars();
    if (stars === 3) return "Luar Biasa! 🏆";
    if (stars === 2) return "Bagus Sekali! 👏";
    if (stars === 1) return "Terus Berlatih! 📖";
    return "Jangan Menyerah! 💪";
  };

  const getOptionClass = (index: number) => {
    if (gameState !== "feedback")
      return "bg-surface-container-lowest border-surface-variant hover:border-primary hover:bg-primary/5 cursor-pointer";
    if (index === currentQuestion?.correctIndex)
      return "bg-green-50 border-green-400 text-green-900";
    if (index === selectedOption && !isCorrect)
      return "bg-red-50 border-red-400 text-red-900";
    return "bg-surface-container-lowest border-surface-variant opacity-50";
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
            <Brain className="w-5 h-5 text-secondary-fixed" />
            GeoQuiz Challenge
          </h1>
          <div className="w-20"></div>
        </div>
      </div>

      {/* IDLE */}
      {gameState === "idle" && (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="bg-surface-container-lowest rounded-3xl p-10 md:p-14 border border-surface-variant shadow-sm">
            <div className="w-20 h-20 bg-secondary-fixed text-on-secondary-fixed rounded-3xl flex items-center justify-center mx-auto mb-8">
              <Brain className="w-10 h-10" />
            </div>
            <h2 className="font-heading text-3xl font-extrabold text-on-surface mb-4">
              GeoQuiz Challenge
            </h2>
            <p className="text-on-surface-variant text-lg mb-8 max-w-lg mx-auto leading-relaxed">
              Jawab 10 pertanyaan geospasial secepat mungkin. Semakin cepat dan
              benar, semakin tinggi skor! Jawaban beruntun memberi bonus
              ekstra.
            </p>
            <div className="flex flex-wrap justify-center gap-6 mb-10 text-sm">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Target className="w-4 h-4 text-primary" />
                <span>{TOTAL_QUESTIONS} soal</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Timer className="w-4 h-4 text-secondary" />
                <span>{TIME_PER_QUESTION} detik/soal</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Zap className="w-4 h-4 text-tertiary" />
                <span>Bonus streak</span>
              </div>
            </div>
            <button
              onClick={startGame}
              className="px-10 py-4 text-base font-bold text-white bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed rounded-full transition-all shadow-lg hover:shadow-xl"
            >
              Mulai Kuis
            </button>
          </div>
        </div>
      )}

      {/* PLAYING & FEEDBACK */}
      {(gameState === "playing" || gameState === "feedback") &&
        currentQuestion && (
          <div className="max-w-3xl mx-auto px-4 py-8">
            {/* Stats Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-surface-container-lowest rounded-xl px-4 py-2 border border-surface-variant">
                  <span className="text-xs text-on-surface-variant">Soal</span>
                  <p className="font-heading font-bold text-on-surface">
                    {currentIndex + 1}/{TOTAL_QUESTIONS}
                  </p>
                </div>
                <div className="bg-surface-container-lowest rounded-xl px-4 py-2 border border-surface-variant">
                  <span className="text-xs text-on-surface-variant">Skor</span>
                  <p className="font-heading font-bold text-secondary">
                    {score}
                  </p>
                </div>
                {streak >= 2 && (
                  <div className="bg-tertiary/10 rounded-xl px-4 py-2 border border-tertiary/30 animate-pulse">
                    <span className="text-xs text-tertiary">Streak</span>
                    <p className="font-heading font-bold text-tertiary">
                      🔥 {streak}x
                    </p>
                  </div>
                )}
              </div>

              {/* Timer */}
              <div
                className={`rounded-xl px-4 py-2 border font-heading font-bold text-lg min-w-[80px] text-center ${gameState === "feedback"
                    ? "bg-surface-container-lowest border-surface-variant text-outline"
                    : timeLeft <= 3
                      ? "bg-error/10 border-error/30 text-error animate-pulse"
                      : "bg-surface-container-lowest border-surface-variant text-on-surface"
                  }`}
              >
                <span className="text-xs font-normal text-on-surface-variant block">
                  Waktu
                </span>
                {gameState === "feedback" ? "—" : `${timeLeft}s`}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="bg-surface-variant rounded-full h-2 overflow-hidden mb-8">
              <div
                className="bg-secondary h-full rounded-full transition-all duration-500"
                style={{
                  width: `${((currentIndex + (gameState === "feedback" ? 1 : 0)) / TOTAL_QUESTIONS) * 100}%`,
                }}
              ></div>
            </div>

            {/* Question Card */}
            <div className="bg-surface-container-lowest rounded-3xl p-8 border border-surface-variant shadow-sm mb-6">
              <div className="mb-2">
                <span className="text-xs font-bold text-primary bg-primary-fixed px-3 py-1 rounded-full uppercase tracking-wider">
                  {currentQuestion.category}
                </span>
              </div>
              <h3 className="font-heading text-xl md:text-2xl font-bold text-on-surface mt-4 leading-snug">
                {currentQuestion.question}
              </h3>
            </div>

            {/* Options */}
            <div className="space-y-3 mb-6">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() =>
                    gameState === "playing" && handleAnswer(index)
                  }
                  disabled={gameState === "feedback"}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center gap-4 ${getOptionClass(index)}`}
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${gameState === "feedback" &&
                        index === currentQuestion.correctIndex
                        ? "bg-green-500 text-white"
                        : gameState === "feedback" &&
                          index === selectedOption &&
                          !isCorrect
                          ? "bg-red-500 text-white"
                          : "bg-surface-container text-on-surface-variant"
                      }`}
                  >
                    {gameState === "feedback" &&
                      index === currentQuestion.correctIndex ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : gameState === "feedback" &&
                      index === selectedOption &&
                      !isCorrect ? (
                      <XCircle className="w-5 h-5" />
                    ) : (
                      String.fromCharCode(65 + index)
                    )}
                  </span>
                  <span className="font-medium text-sm md:text-base">
                    {option}
                  </span>
                </button>
              ))}
            </div>

            {/* Feedback */}
            {gameState === "feedback" && (
              <div
                className={`rounded-2xl p-6 border-2 mb-6 ${isCorrect
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                  }`}
              >
                <div className="flex items-start gap-3">
                  {isCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold text-sm mb-1">
                      {isCorrect
                        ? selectedOption !== null
                          ? "Benar! 🎉"
                          : "Waktu habis!"
                        : "Salah! 😔"}
                    </p>
                    <p className="text-sm opacity-80 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={nextQuestion}
                    className="px-6 py-2.5 text-sm font-bold text-white bg-secondary hover:bg-secondary-fixed-dim rounded-full transition-colors flex items-center gap-2"
                  >
                    {currentIndex + 1 >= TOTAL_QUESTIONS
                      ? "Lihat Hasil"
                      : "Soal Berikutnya"}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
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
            <p className="text-5xl font-heading font-extrabold text-secondary mb-2">
              {score}
            </p>
            <p className="text-on-surface-variant mb-6">poin total</p>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
                <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <p className="font-heading font-bold text-on-surface text-lg">
                  {correctCount}/{TOTAL_QUESTIONS}
                </p>
                <p className="text-xs text-on-surface-variant">Benar</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
                <Zap className="w-5 h-5 text-tertiary mx-auto mb-1" />
                <p className="font-heading font-bold text-on-surface text-lg">
                  {maxStreak}x
                </p>
                <p className="text-xs text-on-surface-variant">Max Streak</p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
                <Trophy className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="font-heading font-bold text-on-surface text-lg">
                  {Math.round((correctCount / TOTAL_QUESTIONS) * 100)}%
                </p>
                <p className="text-xs text-on-surface-variant">Akurasi</p>
              </div>
            </div>

            {/* Simpan Skor ke Leaderboard */}
            <ScoreSubmitCard
              gameType="geoquiz"
              score={score}
              accuracy={(correctCount / TOTAL_QUESTIONS) * 100}
              maxStreak={maxStreak}
              accentColor="secondary"
            />

            {/* Answer Review */}
            <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-surface-variant mb-8 text-left">
              <div className="p-4 border-b border-surface-variant bg-surface-container">
                <h4 className="font-heading font-bold text-on-surface text-sm">
                  Review Jawaban
                </h4>
              </div>
              <div className="divide-y divide-surface-variant max-h-64 overflow-y-auto">
                {history.map((h, i) => (
                  <div key={i} className="p-4 flex items-start gap-3">
                    {h.correct ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-on-surface truncate">
                        {h.question}
                      </p>
                      {!h.correct && (
                        <p className="text-xs text-on-surface-variant mt-1">
                          Jawaban benar:{" "}
                          <span className="font-semibold text-green-700">
                            {h.correctAnswer}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={startGame}
                className="px-8 py-3.5 text-sm font-bold text-white bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed rounded-full transition-colors shadow-md flex items-center gap-2 justify-center"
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
