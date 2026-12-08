"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getMateriList } from "@/lib/services/materiService";
import { MateriItem } from "@/data/materi";
import { Loader2 } from "lucide-react";

export default function Sidebar({ items }: { items?: MateriItem[] }) {
  const pathname = usePathname();
  const [materiData, setMateriData] = useState<MateriItem[]>(items ?? []);
  const [loading, setLoading] = useState(!items);

  useEffect(() => {
    if (items) {
      setMateriData(items);
      setLoading(false);
      return;
    }

    async function fetchMateri() {
      const supabase = createClient();
      const data = await getMateriList(supabase);
      setMateriData(data);
      setLoading(false);
    }
    fetchMateri();
  }, [items]);

  return (
    <div className="w-full lg:w-72 flex-shrink-0 lg:sticky lg:top-24 self-start bg-surface-container-lowest rounded-2xl shadow-sm border border-surface-variant overflow-hidden">
      <div className="p-5 border-b border-surface-variant bg-surface-container-low">
        <h3 className="font-heading font-bold text-on-surface">Daftar Materi</h3>
      </div>
      
      <div className="p-3">
        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
        ) : (
          <ul className="space-y-1">
            {materiData.map((materi) => {
              const isActive = pathname === materi.slug;
            return (
              <li key={materi.id}>
                <Link
                  href={materi.slug}
                  className={`block px-4 py-3 rounded-lg text-sm transition-all border-l-4 ${
                    isActive
                      ? "bg-secondary/10 border-secondary text-secondary font-bold"
                      : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`}
                >
                  {materi.title}
                </Link>
              </li>
            );
          })}
        </ul>
        )}
      </div>
    </div>
  );
}
