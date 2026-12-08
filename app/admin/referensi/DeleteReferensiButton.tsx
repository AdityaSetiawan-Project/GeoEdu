'use client';

import { useState } from 'react';
import { deleteReferensi } from './actions';
import { Trash2, Loader2 } from 'lucide-react';

export default function DeleteReferensiButton({ fileName }: { fileName: string }) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus file "${fileName}" secara permanen dari storage?\n\nTindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    setIsDeleting(true);
    const result = await deleteReferensi(fileName);
    if (result?.error) {
      alert('Gagal menghapus file: ' + result.error);
      setIsDeleting(false);
    }
    // Jika berhasil, halaman akan di-revalidate dan daftar akan refresh
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 border border-red-200 hover:border-red-300"
      title={`Hapus ${fileName}`}
    >
      {isDeleting ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
      {isDeleting ? 'Menghapus...' : 'Hapus'}
    </button>
  );
}
