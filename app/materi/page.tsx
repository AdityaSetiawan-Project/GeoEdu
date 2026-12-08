"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Pencil, Loader2 } from "lucide-react";
import MateriCard from "@/components/ui/MateriCard";
import { useUserRole } from "@/hooks/useUserRole";
import { createClient } from "@/lib/supabase/client";
import { getMateriList } from "@/lib/services/materiService";
import { MateriItem } from "@/data/materi";

export default function MateriPage() {
  const [activeCategory, setActiveCategory] = useState<string>("Semua Kategori");
  const { isAdmin } = useUserRole();
  const [materiData, setMateriData] = useState<MateriItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  const categories = ["Semua Kategori", "Dasar Geospasial", "GIS", "Pemetaan", "Teknologi", "Hukum"];
  
  useEffect(() => {
    async function fetchMateri() {
      try {
        const supabase = createClient();
        const data = await getMateriList(supabase);
        setMateriData(data);
      } catch (error) {
        console.error("Error fetching materi:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchMateri();
  }, []);

  const filteredMateri = activeCategory === "Semua Kategori" 
    ? materiData 
    : materiData.filter(materi => materi.category === activeCategory);

  return (
    <div className="bg-surface min-h-screen py-12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="font-heading text-4xl font-extrabold text-on-surface mb-6">
            Mulai Petualangan <span className="text-primary">Ruangmu</span>
          </h1>
          <p className="text-on-surface-variant text-lg">
            Pilih beragam materi geospasial yang dirancang khusus untuk mudah dipahami.
            Dari konsep dasar, pemetaan, hingga teknologi satelit modern.
          </p>
        </div>

        {/* Filter Categories */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all border ${
                activeCategory === category
                  ? "bg-primary text-white border-primary shadow-md"
                  : "bg-surface-container-lowest text-on-surface-variant border-surface-variant hover:bg-surface-container-low hover:text-primary"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* List of Materials */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : filteredMateri.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMateri.map((item) => (
              <div key={item.id} className="relative group/edit">
                <MateriCard {...item} />
                {/* Admin Edit Button */}
                {isAdmin && (
                  <Link
                    href={`/admin/materi/${item.id}`}
                    className="absolute top-3 right-3 z-10 p-2 bg-secondary text-white rounded-xl shadow-lg opacity-0 group-hover/edit:opacity-100 transition-all duration-200 hover:bg-secondary-fixed-dim hover:scale-110"
                    title="Edit Materi"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-on-surface-variant">Belum ada materi untuk kategori ini.</p>
          </div>
        )}
      </div>
    </div>
  );
}
