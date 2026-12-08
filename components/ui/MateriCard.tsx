import Link from "next/link";
import { Clock, BookOpen, Globe, Layers, Map, Compass, Satellite, Database } from "lucide-react";

interface MateriCardProps {
  title: string;
  description: string;
  icon: string; // Used to map to Lucide icon
  category: string;
  level: "Pemula" | "Menengah" | "Lanjutan" | "Susah";
  slug: string;
  duration?: string;
}

const getIcon = (name: string) => {
  switch (name) {
    case "public": return <Globe className="h-6 w-6" />;
    case "layers": return <Layers className="h-6 w-6" />;
    case "map": return <Map className="h-6 w-6" />;
    case "explore": return <Compass className="h-6 w-6" />;
    case "satellite_alt": return <Satellite className="h-6 w-6" />;
    case "satellite": return <Satellite className="h-6 w-6" />;
    case "data_object": return <Database className="h-6 w-6" />;
    default: return <BookOpen className="h-6 w-6" />;
  }
};

const getLevelColor = (level: string) => {
  switch (level) {
    case "Pemula": return "bg-green-100 text-green-800 border-green-200";
    case "Menengah": return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "Lanjutan": return "bg-orange-100 text-orange-800 border-orange-200";
    default: return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export default function MateriCard({ title, description, icon, category, level, slug, duration = "5 menit" }: MateriCardProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-surface-variant p-6 hover:shadow-md transition-shadow flex flex-col h-full group relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
      
      <div className="flex items-start justify-between mb-4 relative">
        <div className="p-3 bg-primary-fixed text-on-primary-fixed rounded-xl group-hover:bg-secondary group-hover:text-white transition-colors">
          {getIcon(icon)}
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getLevelColor(level)}`}>
          {level}
        </span>
      </div>
      
      <div className="mb-2">
        <span className="text-xs font-bold text-secondary uppercase tracking-wider">{category}</span>
        <h3 className="font-heading font-bold text-lg text-on-surface mt-1 group-hover:text-primary transition-colors line-clamp-2">
          {title}
        </h3>
      </div>
      
      <p className="text-sm text-on-surface-variant flex-grow line-clamp-3 mb-6">
        {description}
      </p>
      
      <div className="flex items-center justify-between pt-4 border-t border-surface-variant relative">
        <div className="flex items-center text-xs text-outline space-x-1 font-medium">
          <Clock className="w-4 h-4" />
          <span>{duration}</span>
        </div>
        
        <Link href={slug} className="text-sm font-bold text-primary hover:text-secondary inline-flex items-center gap-1 transition-colors group/link">
          Mulai Belajar
          <span className="group-hover/link:translate-x-1 transition-transform">→</span>
        </Link>
      </div>
    </div>
  );
}
