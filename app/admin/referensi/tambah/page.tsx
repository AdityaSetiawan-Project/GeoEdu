import { requireAdmin } from '@/lib/auth/requireAdmin';
import Link from 'next/link';
import UploadForm from './UploadForm';

export default async function TambahReferensiPage() {
  await requireAdmin('/admin/referensi/tambah');

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <Link
          href="/admin/referensi"
          className="inline-flex items-center gap-2 text-primary hover:text-secondary font-medium mb-4 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">Kembali ke Daftar Referensi</span>

        </Link>
        <h1 className="text-3xl font-bold text-primary mb-2">Tambah File Referensi</h1>
        <p className="text-on-surface-variant">
          Unggah file PDF, DOCX, ZIP, atau XLSX ke Supabase Storage bucket <code className="bg-surface-container px-2 py-0.5 rounded text-sm border border-surface-variant">referensi</code>.
        </p>
      </div>

      <UploadForm />
    </div>
  );
}
