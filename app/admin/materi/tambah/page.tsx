import { requireAdmin } from '@/lib/auth/requireAdmin';
import Link from 'next/link';
import CreateForm from './CreateForm';

export default async function TambahMateriPage() {
  await requireAdmin('/admin/materi/tambah');

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <Link
          href="/admin/materi"
          className="inline-flex items-center gap-2 text-primary hover:text-secondary font-medium mb-4 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">Kembali ke Daftar Materi</span>
        </Link>
        <h1 className="text-3xl font-bold text-primary mb-2">Tambah Materi Baru</h1>
        <p className="text-on-surface-variant">Isi informasi dasar materi baru di bawah ini.</p>
      </div>

      <CreateForm />
    </div>
  );
}
