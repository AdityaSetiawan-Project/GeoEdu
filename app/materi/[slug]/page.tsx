"use client";

import { useState, useEffect } from "react";
import { notFound, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Home, Pencil, Loader2 } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import { useUserRole } from "@/hooks/useUserRole";
import { createClient } from "@/lib/supabase/client";
import { getMateriBySlug, getMateriList } from "@/lib/services/materiService";
import { MateriItem } from "@/data/materi";

export default function MateriDetailPage({ params }: { params: { slug: string } }) {
  const [materi, setMateri] = useState<MateriItem | null>(null);
  const [materiList, setMateriList] = useState<MateriItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("");
  const { isAdmin } = useUserRole();
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const slugPath = `/materi/${params.slug}`;
      const [materiData, listData] = await Promise.all([
        getMateriBySlug(supabase, slugPath),
        getMateriList(supabase)
      ]);

      if (!materiData) {
        router.push('/404');
        return;
      }

      setMateri(materiData);
      setMateriList(listData);
      
      const tabs = materiData.tabs || [];
      if (tabs.length > 0) {
        setActiveTab(tabs[0].id);
      } else {
        setActiveTab("default");
      }
      setLoading(false);
    }
    fetchData();
  }, [params.slug, router]);

  if (loading) {
    return (
      <div className="bg-surface min-h-screen py-8 flex justify-center items-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!materi) return null;

  const materiIndex = materiList.findIndex(m => m.id === materi.id);
  const nextMateri = materiIndex < materiList.length - 1 ? materiList[materiIndex + 1] : null;
  const prevMateri = materiIndex > 0 ? materiList[materiIndex - 1] : null;

  const tabs = materi.tabs && materi.tabs.length > 0 ? materi.tabs : [
    { id: "default", title: "Materi", content: "<p class='text-on-surface-variant'>Konten materi sedang dalam pengembangan.</p>" }
  ];

  const activeContent = tabs.find(t => t.id === activeTab)?.content;

  return (
    <div className="bg-surface min-h-screen py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex items-center text-sm font-medium text-on-surface-variant mb-8 space-x-2">
          <Link href="/" className="hover:text-primary transition-colors flex items-center">
            <Home className="w-4 h-4" />
          </Link>
          <span>/</span>
          <Link href="/materi" className="hover:text-primary transition-colors">
            Materi
          </Link>
          <span>/</span>
          <span className="text-secondary">{materi.title}</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-12 items-start">
          {/* Left Sidebar */}
          <Sidebar items={materiList} />

          {/* Main Content */}
          <div className="flex-1 max-w-[860px] w-full bg-surface-container-lowest rounded-2xl shadow-sm border border-surface-variant p-6 md:p-10">
            <div className="mb-8 border-b border-surface-variant pb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-primary-fixed text-on-primary-fixed text-xs font-bold rounded-full">
                    {materi.category}
                  </span>
                  <span className="text-sm font-medium text-outline">{materi.duration}</span>
                </div>
                {/* Admin Edit Button */}
                {isAdmin && (
                  <Link
                    href={`/admin/materi/${materi.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/10 hover:bg-secondary text-secondary hover:text-white text-sm font-bold rounded-xl transition-all duration-200 border border-secondary/20 hover:border-secondary shadow-sm hover:shadow-md"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit Materi
                  </Link>
                )}
              </div>
              <h1 className="font-heading text-3xl md:text-4xl font-extrabold text-on-surface mb-4">
                {materi.title}
              </h1>
              <p className="text-lg text-on-surface-variant">
                {materi.description}
              </p>
            </div>

            {/* Tabs Navigation */}
            {tabs.length > 1 && (
              <div className="flex flex-wrap gap-2 border-b border-surface-variant mb-8">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? "border-secondary text-secondary bg-secondary/5"
                        : "border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
                    }`}
                  >
                    {tab.title}
                  </button>
                ))}
              </div>
            )}

            {/* Tab Content */}
            <div 
              className="prose prose-slate max-w-none text-on-surface prose-headings:text-on-surface prose-a:text-secondary hover:prose-a:text-secondary-fixed-dim"
              dangerouslySetInnerHTML={{ __html: activeContent || "" }}
            />

            {/* Prev/Next Navigation */}
            <div className="mt-16 pt-8 border-t border-surface-variant flex flex-col sm:flex-row justify-between gap-4">
              {prevMateri ? (
                <Link href={prevMateri.slug} className="flex-1 group flex items-center p-4 rounded-xl border border-surface-variant hover:border-primary transition-colors bg-surface hover:bg-surface-container-low">
                  <ChevronLeft className="w-5 h-5 text-outline group-hover:text-primary mr-3 transition-colors" />
                  <div className="text-left">
                    <div className="text-xs text-on-surface-variant mb-1">Materi Sebelumnya</div>
                    <div className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors line-clamp-1">{prevMateri.title}</div>
                  </div>
                </Link>
              ) : <div className="flex-1"></div>}

              {nextMateri ? (
                <Link href={nextMateri.slug} className="flex-1 group flex items-center justify-end p-4 rounded-xl border border-surface-variant hover:border-secondary transition-colors bg-surface hover:bg-surface-container-low text-right">
                  <div>
                    <div className="text-xs text-on-surface-variant mb-1">Materi Selanjutnya</div>
                    <div className="font-bold text-sm text-on-surface group-hover:text-secondary transition-colors line-clamp-1">{nextMateri.title}</div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-outline group-hover:text-secondary ml-3 transition-colors" />
                </Link>
              ) : <div className="flex-1"></div>}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
