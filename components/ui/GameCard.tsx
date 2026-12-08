"use client";

import Link from "next/link";
import { MapPin, Brain, Link2, Clock, Users, Trophy } from "lucide-react";
import type { GameInfo } from "@/data/gameData";

const getIcon = (name: string) => {
  switch (name) {
    case "map-pin":
      return <MapPin className="h-7 w-7" />;
    case "brain":
      return <Brain className="h-7 w-7" />;
    case "link":
      return <Link2 className="h-7 w-7" />;
    default:
      return <Trophy className="h-7 w-7" />;
  }
};

const getColorClasses = (color: GameInfo["color"]) => {
  switch (color) {
    case "primary":
      return {
        iconBg: "bg-primary-fixed text-on-primary-fixed",
        iconHover: "group-hover:bg-primary group-hover:text-white",
        accent: "bg-primary/5",
        border: "border-primary/20",
        glow: "group-hover:shadow-[0_0_30px_rgba(0,38,83,0.15)]",
        label: "text-primary",
      };
    case "secondary":
      return {
        iconBg: "bg-secondary-fixed text-on-secondary-fixed",
        iconHover: "group-hover:bg-secondary group-hover:text-white",
        accent: "bg-secondary/5",
        border: "border-secondary/20",
        glow: "group-hover:shadow-[0_0_30px_rgba(0,107,92,0.15)]",
        label: "text-secondary",
      };
    case "tertiary":
      return {
        iconBg: "bg-tertiary-fixed text-on-tertiary-fixed",
        iconHover: "group-hover:bg-tertiary group-hover:text-white",
        accent: "bg-tertiary/5",
        border: "border-tertiary/20",
        glow: "group-hover:shadow-[0_0_30px_rgba(115,92,0,0.15)]",
        label: "text-tertiary",
      };
  }
};

const getDifficultyBadge = (difficulty: string) => {
  switch (difficulty) {
    case "Mudah":
      return "bg-green-100 text-green-800 border-green-200";
    case "Sedang":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "Sulit":
      return "bg-orange-100 text-orange-800 border-orange-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export default function GameCard({ game }: { game: GameInfo }) {
  const colors = getColorClasses(game.color);

  return (
    <Link href={game.slug} className="block h-full">
      <div
        className={`bg-surface-container-lowest rounded-3xl shadow-sm border border-surface-variant p-7 hover:shadow-xl transition-all duration-300 flex flex-col h-full group relative overflow-hidden ${colors.glow}`}
      >
        {/* Decorative Accent */}
        <div
          className={`absolute top-0 right-0 w-40 h-40 ${colors.accent} rounded-bl-full -mr-14 -mt-14 transition-transform duration-500 group-hover:scale-125`}
        ></div>
        <div
          className={`absolute bottom-0 left-0 w-20 h-20 ${colors.accent} rounded-tr-full -ml-6 -mb-6 transition-transform duration-500 group-hover:scale-150`}
        ></div>

        {/* Icon & Badge */}
        <div className="flex items-start justify-between mb-5 relative">
          <div
            className={`p-4 rounded-2xl transition-all duration-300 ${colors.iconBg} ${colors.iconHover} shadow-sm`}
          >
            {getIcon(game.icon)}
          </div>
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${getDifficultyBadge(game.difficulty)}`}
          >
            {game.difficulty}
          </span>
        </div>

        {/* Title & Description */}
        <div className="mb-4 relative">
          <h3 className="font-heading font-bold text-xl text-on-surface mb-2 group-hover:text-primary transition-colors">
            {game.title}
          </h3>
          <p className="text-sm text-on-surface-variant leading-relaxed line-clamp-3">
            {game.description}
          </p>
        </div>

        {/* Meta */}
        <div className="flex-grow"></div>
        <div className="flex items-center gap-4 pt-5 border-t border-surface-variant relative">
          <div className="flex items-center text-xs text-outline gap-1 font-medium">
            <Clock className="w-3.5 h-3.5" />
            <span>{game.duration}</span>
          </div>
          <div className="flex items-center text-xs text-outline gap-1 font-medium">
            <Users className="w-3.5 h-3.5" />
            <span>{game.players}</span>
          </div>
          <div className="flex-grow"></div>
          <span
            className={`text-sm font-bold ${colors.label} inline-flex items-center gap-1 transition-colors group-hover:gap-2`}
          >
            Main
            <span className="group-hover:translate-x-1 transition-transform">
              →
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
