'use client';

import { useState } from 'react';
import { updateMateri } from '../actions';
import Link from 'next/link';

export default function EditForm({ materi, tabs }: { materi: any, tabs: any[] }) {
  const [tabsData, setTabsData] = useState(tabs || []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTabContentChange = (index: number, newContent: string) => {
    const updatedTabs = [...tabsData];
    updatedTabs[index].content = newContent;
    setTabsData(updatedTabs);
  };

  const handleTabTitleChange = (index: number, newTitle: string) => {
    const updatedTabs = [...tabsData];
    updatedTabs[index].title = newTitle;
    setTabsData(updatedTabs);
  };

  const handleAddTab = () => {
    const newTabId = `tab-${Date.now()}`;
    setTabsData([
      ...tabsData,
      { tab_id: newTabId, title: "Tab Baru", content: "<p>Konten baru...</p>" }
    ]);
  };

  const handleRemoveTab = (index: number) => {
    if (confirm('Yakin ingin menghapus tab ini?')) {
      const updatedTabs = [...tabsData];
      updatedTabs.splice(index, 1);
      setTabsData(updatedTabs);
    }
  };

  return (
    <form
      action={async (formData) => {
        setIsSubmitting(true);
        try {
          // Tambahkan data tabs sebagai JSON string ke form
          formData.append('tabs_data', JSON.stringify(tabsData));
          const result = await updateMateri(materi.id, formData);

          if (result && result.error) {
            alert('Gagal menyimpan: ' + result.error);
            setIsSubmitting(false);
          }
          // Jika sukses, redirect akan ditangani secara otomatis oleh server action
        } catch (error) {
          console.error(error);
          alert('Terjadi kesalahan yang tidak terduga');
          setIsSubmitting(false);
        }
      }}
      className="space-y-8"
    >
      <div className="bg-surface-container-low p-6 rounded-2xl border border-surface-variant shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-primary mb-4 border-b border-surface-variant pb-2">Data Utama Materi</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-on-surface">Judul Materi</label>
            <input
              name="title"
              defaultValue={materi.title}
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-on-surface">Slug (URL)</label>
            <input
              name="slug"
              defaultValue={materi.slug}
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-on-surface">Deskripsi Singkat</label>
          <textarea
            name="description"
            defaultValue={materi.description}
            required
            rows={2}
            className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-on-surface">Kategori</label>
            <select
              name="category"
              defaultValue={materi.category}
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            >
              <option value="Dasar Geospasial">Dasar Geospasial</option>
              <option value="GIS">GIS</option>
              <option value="Pemetaan">Pemetaan</option>
              <option value="Teknologi">Teknologi</option>
              <option value="Hukum">Hukum</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-on-surface">Level</label>
            <select
              name="level"
              defaultValue={materi.level}
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            >
              <option value="Pemula">Pemula</option>
              <option value="Menengah">Menengah</option>
              <option value="Lanjutan">Lanjutan</option>
              <option value="Susah">Susah</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-on-surface">Material Icon (Teks)</label>
            <input
              name="icon"
              defaultValue={materi.icon}
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            />
          </div>
        </div>
      </div>

      {tabsData.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">tabs</span>
            Konten Tabs (HTML)
          </h2>

          {tabsData.map((tab, index) => (
            <div key={tab.tab_id} className="bg-surface-container-low p-6 rounded-2xl border border-surface-variant shadow-sm space-y-4">
              <div className="flex gap-4 items-center mb-2">
                <div className="bg-secondary/10 text-secondary w-8 h-8 rounded-full flex items-center justify-center font-bold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <label className="text-xs font-medium text-on-surface-variant block mb-1">Judul Tab (ID: {tab.tab_id})</label>
                  <input
                    value={tab.title}
                    onChange={(e) => handleTabTitleChange(index, e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-lowest border border-surface-variant focus:border-secondary focus:ring-1 outline-none transition-all text-on-surface font-medium"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveTab(index)}
                  className="text-error hover:bg-error/10 p-2 rounded-lg transition-colors"
                  title="Hapus Tab"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>

              <div>
                <label className="text-sm font-medium text-on-surface-variant flex justify-between mb-2">
                  <span>Isi Konten HTML Mentah</span>
                  <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded">Gunakan tag HTML standar</span>
                </label>
                <textarea
                  value={tab.content}
                  onChange={(e) => handleTabContentChange(index, e.target.value)}
                  rows={10}
                  className="w-full px-4 py-4 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-secondary focus:ring-1 outline-none transition-all text-on-surface font-mono text-sm leading-relaxed"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={handleAddTab}
            className="w-full py-4 border-2 border-dashed border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50 rounded-2xl transition-all font-medium flex justify-center items-center gap-2"
          >
            <span className="material-symbols-outlined"></span>
            Tambah Tab Konten Baru
          </button>
        </div>
      )}

      {tabsData.length === 0 && (
        <div className="space-y-6">
          <button
            type="button"
            onClick={handleAddTab}
            className="w-full py-8 border-2 border-dashed border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50 rounded-2xl transition-all font-medium flex flex-col justify-center items-center gap-2"
          >
            <span className="material-symbols-outlined text-4xl"></span>
            Belum ada tab konten. Klik di sini untuk menambahkan!
          </button>
        </div>
      )}

      <div className="flex gap-4 pt-4 border-t border-surface-variant sticky bottom-4 bg-surface/80 backdrop-blur-md p-4 rounded-2xl shadow-lg border-surface-variant border">
        <Link
          href="/admin/materi"
          className="px-6 py-3 rounded-xl border border-surface-variant hover:bg-surface-container-lowest text-on-surface-variant font-medium transition-colors"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-medium px-6 py-3 rounded-xl transition-colors shadow-sm flex justify-center items-center gap-2"
        >
          {isSubmitting ? (
            <>Menyimpan...</>
          ) : (
            <>
              <span className="material-symbols-outlined text-sm"></span>
              Simpan Perubahan
            </>
          )}
        </button>
      </div>
    </form>
  );
}
