"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  RotateCcw,
  Star,
  Timer,
  Target,
  Zap,
  ChevronRight,
} from "lucide-react";
import { provinceData } from "@/data/gameData";
import type { ProvinceData } from "@/data/gameData";
import ScoreSubmitCard from "@/components/ui/ScoreSubmitCard";

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
);
const MapClickHandler = dynamic(() => import("./MapClickHandler"), {
  ssr: false,
});

type GameState = "idle" | "playing" | "feedback" | "result";

const TOTAL_ROUNDS = 10;
const TIME_PER_ROUND = 30;
const MAX_SCORE_PER_ROUND = 1000;

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function getDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) *
    Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculateScore(distanceKm: number): number {
  if (distanceKm <= 50) return MAX_SCORE_PER_ROUND;
  if (distanceKm >= 1500) return 0;
  return Math.round(MAX_SCORE_PER_ROUND * (1 - distanceKm / 1500));
}

export default function TebakProvinsiPage() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [provinces, setProvinces] = useState<ProvinceData[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_ROUND);
  const [clickedPosition, setClickedPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [roundDistance, setRoundDistance] = useState<number | null>(null);
  const [roundScore, setRoundScore] = useState<number | null>(null);
  const [roundHistory, setRoundHistory] = useState<
    { province: string; distance: number; score: number }[]
  >([]);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  // Load leaflet CSS
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    setLeafletLoaded(true);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  const currentProvince = provinces[currentRound];

  // Timer
  useEffect(() => {
    if (gameState !== "playing") return;
    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, timeLeft]);

  const startGame = useCallback(() => {
    const shuffled = shuffleArray(provinceData).slice(0, TOTAL_ROUNDS);
    setProvinces(shuffled);
    setCurrentRound(0);
    setScore(0);
    setTimeLeft(TIME_PER_ROUND);
    setClickedPosition(null);
    setRoundDistance(null);
    setRoundScore(null);
    setRoundHistory([]);
    setGameState("playing");
  }, []);

  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      if (gameState !== "playing" || !currentProvince) return;

      const dist = getDistance(lat, lng, currentProvince.lat, currentProvince.lng);
      const pts = calculateScore(dist);

      setClickedPosition({ lat, lng });
      setRoundDistance(Math.round(dist));
      setRoundScore(pts);
      setScore((s) => s + pts);
      setRoundHistory((h) => [
        ...h,
        { province: currentProvince.name, distance: Math.round(dist), score: pts },
      ]);
      setGameState("feedback");
    },
    [gameState, currentProvince]
  );

  const handleTimeUp = useCallback(() => {
    if (!currentProvince) return;
    setRoundDistance(null);
    setRoundScore(0);
    setRoundHistory((h) => [
      ...h,
      { province: currentProvince.name, distance: -1, score: 0 },
    ]);
    setGameState("feedback");
  }, [currentProvince]);

  const nextRound = useCallback(() => {
    if (currentRound + 1 >= TOTAL_ROUNDS) {
      setGameState("result");
    } else {
      setCurrentRound((r) => r + 1);
      setTimeLeft(TIME_PER_ROUND);
      setClickedPosition(null);
      setRoundDistance(null);
      setRoundScore(null);
      setGameState("playing");
    }
  }, [currentRound]);

  const getStars = () => {
    const maxScore = TOTAL_ROUNDS * MAX_SCORE_PER_ROUND;
    const pct = score / maxScore;
    if (pct >= 0.8) return 3;
    if (pct >= 0.5) return 2;
    if (pct >= 0.2) return 1;
    return 0;
  };

  const getPerformanceLabel = () => {
    const stars = getStars();
    if (stars === 3) return "Ahli Geografi! 🌟";
    if (stars === 2) return "Cukup Bagus! 👍";
    if (stars === 1) return "Terus Belajar! 📚";
    return "Jangan Menyerah! 💪";
  };

  // Custom marker icons
  const markerIcons = useMemo(() => {
    if (typeof window === "undefined") return { clicked: undefined, correct: undefined };
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const L = require("leaflet");
    return {
      clicked: new L.Icon({
        iconUrl:
          "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      }),
      correct: new L.Icon({
        iconUrl:
          "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      }),
    };
  }, []);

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
            <MapPin className="w-5 h-5 text-secondary-fixed" />
            Tebak Provinsi
          </h1>
          <div className="w-20"></div>
        </div>
      </div>

      {/* IDLE State */}
      {gameState === "idle" && (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="bg-surface-container-lowest rounded-3xl p-10 md:p-14 border border-surface-variant shadow-sm">
            <div className="w-20 h-20 bg-primary-fixed text-on-primary-fixed rounded-3xl flex items-center justify-center mx-auto mb-8">
              <MapPin className="w-10 h-10" />
            </div>
            <h2 className="font-heading text-3xl font-extrabold text-on-surface mb-4">
              Tebak Provinsi Indonesia
            </h2>
            <p className="text-on-surface-variant text-lg mb-8 max-w-lg mx-auto leading-relaxed">
              Kamu akan diberikan nama provinsi, lalu klik lokasi yang benar di
              peta Indonesia. Semakin dekat tebakan kamu, semakin tinggi skor!
            </p>
            <div className="flex flex-wrap justify-center gap-6 mb-10 text-sm">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Target className="w-4 h-4 text-primary" />
                <span>{TOTAL_ROUNDS} ronde</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Timer className="w-4 h-4 text-secondary" />
                <span>{TIME_PER_ROUND} detik/ronde</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <Zap className="w-4 h-4 text-tertiary" />
                <span>Maks {MAX_SCORE_PER_ROUND} poin/ronde</span>
              </div>
            </div>
            <button
              onClick={startGame}
              className="px-10 py-4 text-base font-bold text-white bg-primary hover:bg-primary-container rounded-full transition-all shadow-lg hover:shadow-xl"
            >
              Mulai Bermain
            </button>
          </div>
        </div>
      )}

      {/* PLAYING & FEEDBACK States */}
      {(gameState === "playing" || gameState === "feedback") && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Game Info Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-4">
              <div className="bg-surface-container-lowest rounded-xl px-4 py-2 border border-surface-variant">
                <span className="text-xs text-on-surface-variant">Ronde</span>
                <p className="font-heading font-bold text-on-surface">
                  {currentRound + 1}/{TOTAL_ROUNDS}
                </p>
              </div>
              <div className="bg-surface-container-lowest rounded-xl px-4 py-2 border border-surface-variant">
                <span className="text-xs text-on-surface-variant">Skor</span>
                <p className="font-heading font-bold text-secondary">{score}</p>
              </div>
            </div>

            {/* Target Province */}
            <div className="bg-primary text-white px-6 py-3 rounded-2xl font-heading font-bold text-lg shadow-md flex items-center gap-2 order-first md:order-none w-full md:w-auto justify-center">
              <MapPin className="w-5 h-5 text-secondary-fixed" />
              Temukan: {currentProvince?.name}
            </div>

            {/* Timer */}
            <div
              className={`rounded-xl px-4 py-2 border font-heading font-bold text-lg min-w-[80px] text-center ${gameState === "feedback"
                ? "bg-surface-container-lowest border-surface-variant text-outline"
                : timeLeft <= 5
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

          {/* Map */}
          <div className="relative rounded-2xl overflow-hidden border-2 border-surface-variant shadow-lg bg-surface-container-low">
            {leafletLoaded && (
              <div style={{ height: "500px", width: "100%" }}>
                <MapContainer
                  center={[-2.5, 118]}
                  zoom={5}
                  style={{ height: "100%", width: "100%" }}
                  className="z-0"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {gameState === "playing" && (
                    <MapClickHandler onClick={handleMapClick} />
                  )}
                  {gameState === "feedback" && clickedPosition && markerIcons.clicked && (
                    <Marker
                      position={[clickedPosition.lat, clickedPosition.lng]}
                      icon={markerIcons.clicked}
                    >
                      <Popup>Tebakan Kamu</Popup>
                    </Marker>
                  )}
                  {gameState === "feedback" && currentProvince && markerIcons.correct && (
                    <Marker
                      position={[currentProvince.lat, currentProvince.lng]}
                      icon={markerIcons.correct}
                    >
                      <Popup>
                        {currentProvince.name} ({currentProvince.capital})
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>
            )}

            {/* Feedback Overlay */}
            {gameState === "feedback" && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="text-white">
                    {roundDistance !== null ? (
                      <>
                        <p className="text-sm opacity-80">Jarak tebakan</p>
                        <p className="font-heading font-bold text-2xl">
                          {roundDistance} km
                        </p>
                        <p className="text-secondary-fixed font-bold">
                          +{roundScore} poin
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm opacity-80">Waktu habis!</p>
                        <p className="font-heading font-bold text-xl text-error-container">
                          Tidak ada tebakan
                        </p>
                        <p className="text-white/60 font-bold">+0 poin</p>
                      </>
                    )}
                  </div>
                  <button
                    onClick={nextRound}
                    className="px-6 py-3 text-sm font-bold text-white bg-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed rounded-full transition-colors shadow-lg flex items-center gap-2"
                  >
                    {currentRound + 1 >= TOTAL_ROUNDS
                      ? "Lihat Hasil"
                      : "Lanjut"}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="mt-4 bg-surface-variant rounded-full h-2 overflow-hidden">
            <div
              className="bg-secondary h-full rounded-full transition-all duration-500"
              style={{
                width: `${((currentRound + (gameState === "feedback" ? 1 : 0)) / TOTAL_ROUNDS) * 100}%`,
              }}
            ></div>
          </div>
        </div>
      )}

      {/* RESULT State */}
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
            <p className="text-5xl font-heading font-extrabold text-primary mb-2">
              {score}
            </p>
            <p className="text-on-surface-variant mb-8">
              dari {TOTAL_ROUNDS * MAX_SCORE_PER_ROUND} poin maksimal
            </p>

            {/* History Table */}
            <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-surface-variant mb-8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary text-white">
                    <th className="p-3 text-left">#</th>
                    <th className="p-3 text-left">Provinsi</th>
                    <th className="p-3 text-right">Jarak</th>
                    <th className="p-3 text-right">Poin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-variant">
                  {roundHistory.map((r, i) => (
                    <tr
                      key={i}
                      className={
                        i % 2 === 0
                          ? "bg-surface-container-lowest"
                          : "bg-surface-container-low"
                      }
                    >
                      <td className="p-3 font-medium">{i + 1}</td>
                      <td className="p-3">{r.province}</td>
                      <td className="p-3 text-right">
                        {r.distance === -1 ? "—" : `${r.distance} km`}
                      </td>
                      <td className="p-3 text-right font-bold text-secondary">
                        {r.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Simpan Skor ke Leaderboard */}
            <ScoreSubmitCard
              gameType="tebak-provinsi"
              score={score}
              accuracy={(score / (TOTAL_ROUNDS * MAX_SCORE_PER_ROUND)) * 100}
              accentColor="primary"
            />

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={startGame}
                className="px-8 py-3.5 text-sm font-bold text-white bg-primary hover:bg-primary-container rounded-full transition-colors shadow-md flex items-center gap-2 justify-center"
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
