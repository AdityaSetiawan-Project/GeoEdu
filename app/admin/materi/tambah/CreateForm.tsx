'use client';

import { useState } from 'react';
import { createMateri } from '../actions';
import Link from 'next/link';

export default function CreateForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <form
      action={async (formData) => {
        setIsSubmitting(true);
        try {
          const result = await createMateri(formData);
          if (result && result.error) {
            alert('Gagal menambahkan materi: ' + result.error);
            setIsSubmitting(false);
          }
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
              placeholder="Contoh: Pengenalan Peta"
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-on-surface">ID Materi (Kunci Unik)</label>
            <input
              name="id"
              placeholder="Contoh: pengenalan-peta"
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-on-surface">Slug (URL Route)</label>
            <input
              name="slug"
              placeholder="Contoh: /materi/pengenalan-peta"
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-on-surface">Deskripsi Singkat</label>
          <textarea
            name="description"
            placeholder="Materi ini akan membahas tentang..."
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
              defaultValue="Dasar Geospasial"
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
              defaultValue="Pemula"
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
              placeholder="Contoh: map, layers, public"
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface"
            />
          </div>
        </div>

        <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 mt-4">
          <p className="text-sm text-on-surface-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-base">info</span>
            Satu tab kosong berjudul "Pengantar" akan dibuat otomatis. Anda bisa mengedit dan menambahkan tab lainnya setelah materi dibuat.
          </p>
        </div>
      </div>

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
              <span className="material-symbols-outlined text-sm">Buat Materi Baru</span>

            </>
          )}
        </button>
      </div>
    </form>
  );
}
