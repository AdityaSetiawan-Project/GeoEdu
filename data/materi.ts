export interface MateriTab {
  id: string;
  title: string;
  content: string; // HTML or Markdown-like string
}

export interface MateriItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "Dasar Geospasial" | "GIS" | "Pemetaan" | "Teknologi" | "Hukum";
  level: "Pemula" | "Menengah" | "Lanjutan" | "Susah";
  slug: string;
  duration?: string;
  tabs?: MateriTab[];
}

export const materiData: MateriItem[] = [];
