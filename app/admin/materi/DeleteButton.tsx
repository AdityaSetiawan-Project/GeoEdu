'use client';

import { useState } from 'react';
import { deleteMateri } from './actions';
import { useRouter } from 'next/navigation';

export default function DeleteButton({ id, title }: { id: string; title: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`Apakah Anda yakin ingin menghapus materi "${title}"?\nSemua tab di dalamnya juga akan terhapus.`)) {
      return;
    }

    setIsDeleting(true);
    const result = await deleteMateri(id);
    setIsDeleting(false);

    if (result.error) {
      alert(`Gagal menghapus: ${result.error}`);
    } else {
      router.push('/admin/materi?success=Materi%20berhasil%20dihapus');
      router.refresh();
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="inline-block px-4 py-2 bg-error/10 hover:bg-error/20 text-error text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
    >
      {isDeleting ? 'Menghapus...' : 'Hapus'}
    </button>
  );
}
