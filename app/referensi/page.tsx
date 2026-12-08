"use client";

import { useState, useEffect } from "react";
import { 
  ReferenceItem, 
  referenceMetadataMap, 
  referenceData as fallbackReferences 
} from "@/data/referenceData";
import { supabase } from "@/lib/supabase";
import { 
  ExternalLink, 
  Search, 
  Filter, 
  BookOpen, 
  Eye, 
  Download, 
  X, 
  FileText, 
  Database, 
  Layers, 
  Book, 
  Info
} from "lucide-react";

export default function ReferensiPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [previewItem, setPreviewItem] = useState<ReferenceItem | null>(null);
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [references, setReferences] = useState<ReferenceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Ambil URL Supabase dari environment variable
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

  // Helper to resolve metadata from file name
  const getFileMetadata = (fileName: string) => {
    if (referenceMetadataMap[fileName]) {
      return referenceMetadataMap[fileName];
    }
    
    // Fallback logic for unknown files uploaded dynamically
    const lowerName = fileName.toLowerCase();
    let category: "Modul" | "Dokumen" | "Dataset" | "Jurnal" = "Dokumen";
    let icon = Book;
    let color = "bg-slate-500";
    
    if (lowerName.includes("modul") || lowerName.includes("materi") || lowerName.includes("panduan") || lowerName.includes("tutorial")) {
      category = "Modul";
      icon = Book;
      color = "bg-blue-500";
    } else if (lowerName.includes("jurnal") || lowerName.includes("artikel") || lowerName.includes("pb") || lowerName.includes("ed")) {
      category = "Jurnal";
      icon = Layers;
      color = "bg-purple-500";
    } else if (lowerName.includes("dataset") || lowerName.includes("shp") || lowerName.includes("db") || lowerName.includes("data")) {
      category = "Dataset";
      icon = Database;
      color = "bg-amber-500";
    }
    
    // Generate clean title (remove extension and replace separators with space)
    const cleanTitle = fileName
      .replace(/\.[^/.]+$/, "") // remove extension
      .replace(/[_-]/g, " ")     // replace underscore/dash with space
      .replace(/\b\w/g, (c) => c.toUpperCase()); // capitalize words
      
    return {
      title: cleanTitle,
      description: "Dokumen referensi geospasial yang diunggah ke Supabase Storage.",
      category,
      icon,
      color
    };
  };

  // Fungsi helper untuk generate URL file referensi dari Supabase Storage
  const getStorageUrl = (fileName: string) => {
    if (!supabaseUrl) return `/referensi/${fileName}`;
    const { data } = supabase.storage.from("referensi").getPublicUrl(fileName);
    return data.publicUrl;
  };

  // Fetch file list from Supabase Storage
  useEffect(() => {
    const fetchReferences = async () => {
      setIsLoading(true);
      try {
        const { data: files, error } = await supabase.storage.from("referensi").list("", {
          sortBy: { column: "name", order: "asc" }
        });
        
        if (error) throw error;
        
        if (files) {
          // Map files to ReferenceItem structure
          const mapped = files.map((file: any) => {
            const metadata = getFileMetadata(file.name);
            const sizeInMb = (file.metadata?.size || 0) / (1024 * 1024);
            const sizeStr = sizeInMb >= 1 
              ? `${sizeInMb.toFixed(1)} MB` 
              : `${((file.metadata?.size || 0) / 1024).toFixed(0)} KB`;
              
            return {
              id: file.id || `file-${file.name}`,
              title: metadata.title,
              description: metadata.description,
              category: metadata.category,
              icon: metadata.icon,
              color: metadata.color,
              fileSize: sizeStr,
              fileType: (file.name.split(".").pop()?.toUpperCase() || "PDF") as any,
              fileName: file.name
            };
          });
          setReferences(mapped);
        } else {
          setReferences([]);
        }
      } catch (err) {
        console.error("Gagal mengambil referensi dari Supabase:", err);
        // Fallback to local data if query fails
        setReferences(fallbackReferences);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchReferences();
  }, [supabaseUrl]);

  const categories = ["Semua", "Modul", "Dokumen", "Dataset", "Jurnal"];

  const filteredReferences = references.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Semua" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getFileIcon = (type: string) => {
    switch (type) {
      case "PDF":
        return <FileText className="w-5 h-5 text-red-500" />;
      case "ZIP":
      case "SHP":
        return <Database className="w-5 h-5 text-amber-500" />;
      case "DOCX":
        return <FileText className="w-5 h-5 text-blue-500" />;
      default:
        return <Book className="w-5 h-5 text-primary" />;
    }
  };

  const handleOpenPreview = (item: ReferenceItem) => {
    setPreviewItem(item);
    setIsIframeLoading(true);
  };

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      {/* Hero Section */}
      <section className="relative bg-primary topo-pattern text-white py-20 overflow-hidden border-b border-primary-container">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/95"></div>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 text-secondary-fixed border border-secondary/30 mb-6 backdrop-blur-sm">
            <BookOpen className="w-4 h-4 text-secondary-fixed" />
            <span className="text-sm font-bold tracking-wide uppercase">Pusat Referensi GeoEdu</span>
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">
            Sumber Belajar <span className="text-secondary-fixed">Geospasial</span>
          </h1>
          <p className="text-primary-fixed-dim text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Akses cepat ke berkas modul praktikum, dokumen panduan, jurnal, dan dataset. Semua file disimpan secara aman di Supabase Storage untuk pengunduhan berkecepatan tinggi.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-8 relative z-20">
        
        {/* Info Banner */}
        <div className="mb-8 flex items-start gap-4 p-4 rounded-2xl bg-secondary/10 border border-secondary/20 text-on-secondary-container backdrop-blur-sm">
          <Info className="w-6 h-6 text-secondary flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm text-secondary">Integrasi Supabase Storage Aktif</h4>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Seluruh berkas referensi di bawah ini dialirkan langsung dari server penyimpanan awan Supabase. Anda dapat membaca berkas PDF secara instan di dalam penampil web interaktif, atau mengunduhnya secara lokal untuk dipelajari offline.
            </p>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-xl border border-surface-variant mb-12 flex flex-col md:flex-row gap-4 items-center backdrop-blur-md bg-opacity-90">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Cari modul, dokumen, jurnal, atau dataset..."
              className="w-full pl-12 pr-4 py-3 bg-surface-container-low border border-surface-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary/50 transition-all text-on-surface"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
            <Filter className="w-5 h-5 text-on-surface-variant mr-2 hidden md:block" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-secondary text-white shadow-lg shadow-secondary/20"
                    : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-transparent hover:border-surface-variant"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* References Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            // Skeleton Loading
            Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-surface-container-lowest rounded-3xl p-6 md:p-8 border border-surface-variant/40 flex flex-col h-[280px]"
              >
                <div className="h-1.5 w-full bg-surface-variant rounded mb-5"></div>
                <div className="flex justify-between items-start mb-5">
                  <div className="h-6 w-20 bg-surface-variant rounded-full"></div>
                  <div className="h-5 w-24 bg-surface-variant rounded"></div>
                </div>
                <div className="h-6 w-3/4 bg-surface-variant rounded mb-3"></div>
                <div className="h-4 w-full bg-surface-variant rounded mb-2"></div>
                <div className="h-4 w-5/6 bg-surface-variant rounded mb-6"></div>
                <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-surface-variant/40">
                  <div className="h-10 bg-surface-variant rounded-xl"></div>
                  <div className="h-10 bg-surface-variant rounded-xl"></div>
                </div>
              </div>
            ))
          ) : filteredReferences.length > 0 ? (
            filteredReferences.map((ref) => {
              const fileUrl = getStorageUrl(ref.fileName);
              return (
                <div
                  key={ref.id}
                  className="group relative flex flex-col bg-surface-container-lowest rounded-3xl overflow-hidden border border-surface-variant hover:border-secondary/40 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  {/* Visual accent top border */}
                  <div className={`h-1.5 w-full ${ref.color}`}></div>

                  <div className="p-6 md:p-8 flex-grow flex flex-col">
                    <div className="flex justify-between items-start mb-5">
                      {/* Category badge */}
                      <span className="px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-bold uppercase tracking-wider">
                        {ref.category}
                      </span>
                      
                      {/* File type and size badges */}
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          ref.fileType === "PDF" ? "bg-red-100 text-red-700 border border-red-200" :
                          ref.fileType === "ZIP" ? "bg-amber-100 text-amber-700 border border-amber-200" :
                          ref.fileType === "DOCX" ? "bg-blue-100 text-blue-700 border border-blue-200" :
                          "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}>
                          {ref.fileType}
                        </span>
                        <span className="text-[10px] text-on-surface-variant font-bold bg-surface-container px-2 py-0.5 rounded border border-surface-variant">
                          {ref.fileSize}
                        </span>
                      </div>
                    </div>

                    <h3 className="font-heading text-lg font-bold text-on-surface mb-3 group-hover:text-secondary transition-colors leading-tight line-clamp-2">
                      {ref.title}
                    </h3>
                    
                    <p className="text-on-surface-variant text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                      {ref.description}
                    </p>
                    
                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-surface-variant/60">
                      <button
                        onClick={() => handleOpenPreview(ref)}
                        className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-secondary text-secondary hover:bg-secondary/5 font-bold text-xs transition-all active:scale-[0.98]"
                      >
                        <Eye className="w-4 h-4" />
                        Baca Online
                      </button>
                      <a
                        href={fileUrl}
                        download={ref.fileName}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 font-bold text-xs transition-all shadow-md shadow-secondary/10 hover:shadow-lg active:scale-[0.98]"
                      >
                        <Download className="w-4 h-4" />
                        Unduh File
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-20 text-center">
              <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-on-surface-variant opacity-20" />
              </div>
              <h3 className="text-xl font-bold text-on-surface">Tidak ada referensi ditemukan</h3>
              <p className="text-on-surface-variant mt-2">Coba gunakan kata kunci pencarian atau kategori lain.</p>
            </div>
          )}
        </div>
      </main>

      {/* Reader / Preview Modal */}
      {previewItem && (() => {
        const fileUrl = getStorageUrl(previewItem.fileName);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in">
            <div className="relative w-full max-w-5xl h-[85vh] bg-surface rounded-3xl overflow-hidden border border-surface-variant shadow-2xl flex flex-col animate-scale-up">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 bg-surface-container-low border-b border-surface-variant">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-surface-container rounded-xl">
                    {getFileIcon(previewItem.fileType)}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-on-surface text-base md:text-lg line-clamp-1">
                      {previewItem.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant flex items-center gap-2">
                      <span className="font-bold uppercase">{previewItem.fileType}</span>
                      <span>•</span>
                      <span>{previewItem.fileSize}</span>
                      <span>•</span>
                      <span>{previewItem.category}</span>
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <a
                    href={fileUrl}
                    download={previewItem.fileName}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/95 transition-colors flex items-center gap-1.5 text-xs font-bold shadow-md shadow-secondary/15"
                    title="Unduh Berkas"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Unduh</span>
                  </a>
                  
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors flex items-center gap-1.5 text-xs font-bold border border-surface-variant"
                    title="Buka Langsung"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="hidden sm:inline">Buka Langsung</span>
                  </a>

                  <button
                    onClick={() => setPreviewItem(null)}
                    className="p-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors border border-surface-variant"
                    aria-label="Tutup penampil"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body / Viewer */}
              <div className="flex-grow bg-slate-900/40 relative flex items-center justify-center">
                {!supabaseUrl ? (
                  <div className="text-center p-8 max-w-md bg-surface-container-lowest rounded-3xl border border-surface-variant shadow-xl">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <X className="w-8 h-8 text-red-600" />
                    </div>
                    <h4 className="font-heading font-bold text-lg text-on-surface mb-2">Supabase Belum Dikonfigurasi</h4>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      Variabel lingkungan <code>NEXT_PUBLIC_SUPABASE_URL</code> tidak ditemukan. Silakan konfigurasi file <code>.env.local</code> Anda terlebih dahulu.
                    </p>
                  </div>
                ) : previewItem.fileType === "ZIP" ? (
                  <div className="text-center p-8 max-w-md bg-surface-container-lowest rounded-3xl border border-surface-variant shadow-xl">
                    <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Database className="w-8 h-8 text-amber-600" />
                    </div>
                    <h4 className="font-heading font-bold text-lg text-on-surface mb-2">Peninjauan Instan Tidak Tersedia</h4>
                    <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
                      Berkas ini dalam format <strong>ZIP ({previewItem.title})</strong> yang berisi data spasial seperti Shapefile (SHP). Format ini tidak dapat dibaca langsung di browser. Silakan unduh berkas untuk menggunakan datanya.
                    </p>
                    <div className="flex gap-3 justify-center">
                      <a
                        href={fileUrl}
                        download={previewItem.fileName}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-2.5 bg-secondary text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-secondary/90 shadow-md shadow-secondary/15 transition-all"
                      >
                        <Download className="w-4 h-4" />
                        Unduh Berkas ZIP
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    {isIframeLoading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm z-10">
                        <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-xs text-on-surface-variant font-medium mt-4">Memuat dokumen dari Supabase Storage...</p>
                      </div>
                    )}
                    <iframe
                      src={fileUrl}
                      className="w-full h-full border-none"
                      onLoad={() => setIsIframeLoading(false)}
                    ></iframe>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Footer Decoration */}
      <div className="py-12 text-center text-on-surface-variant text-sm opacity-50">
        © 2026 GeoEdu Portal • Informasi Lokasi untuk Masa Depan
      </div>
    </div>
  );
}
