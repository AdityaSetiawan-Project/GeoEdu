import { requireAdmin } from '@/lib/auth/requireAdmin';
import Link from 'next/link';
import DeleteButton from './DeleteButton';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const revalidate = 0; // Pastikan data selalu segar di admin

export default async function AdminMateriList({
  searchParams,
}: {
  searchParams: { success?: string; error?: string };
}) {
  const { supabase } = await requireAdmin('/admin/materi');

  const { data: materiList, error } = await supabase
    .from('materi')
    .select('*')
    .order('title', { ascending: true });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2">Daftar Materi</h1>
          <p className="text-on-surface-variant">Kelola konten edukasi geospasial Anda di sini.</p>
        </div>

        <Link
          href="/admin/materi/tambah"
          className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">Tambah Materi Baru</span>

        </Link>
      </div>

      {/* Notifikasi Success / Error */}
      {searchParams?.success && (
        <div className="mb-6 flex items-center gap-3 p-4 bg-green-50 border border-green-200 text-green-800 rounded-2xl">
          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
          <p className="text-sm font-medium">{searchParams.success}</p>
        </div>
      )}
      {searchParams?.error && (
        <div className="mb-6 flex items-center gap-3 p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm font-medium">{searchParams.error}</p>
        </div>
      )}

      {error ? (
        <div className="p-4 bg-error/10 text-error rounded-xl border border-error/20">
          Gagal memuat data: {error.message}
        </div>
      ) : (
        <div className="bg-surface-container-low rounded-2xl border border-surface-variant overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container border-b border-surface-variant">
                  <th className="p-4 font-semibold text-on-surface">Judul</th>
                  <th className="p-4 font-semibold text-on-surface">Kategori</th>
                  <th className="p-4 font-semibold text-on-surface">Level</th>
                  <th className="p-4 font-semibold text-on-surface text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-variant">
                {materiList?.map((materi) => (
                  <tr key={materi.id} className="hover:bg-surface-container-lowest transition-colors group">
                    <td className="p-4">
                      <p className="font-medium text-primary group-hover:text-secondary transition-colors">{materi.title}</p>
                      <p className="text-xs text-on-surface-variant truncate max-w-xs">{materi.description}</p>
                    </td>
                    <td className="p-4">
                      <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                        {materi.category}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-on-surface-variant">
                      {materi.level}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/admin/materi/${materi.id}`}
                          className="inline-block px-4 py-2 bg-secondary/10 hover:bg-secondary/20 text-secondary text-sm font-medium rounded-lg transition-colors"
                        >
                          Edit
                        </Link>
                        <DeleteButton id={materi.id} title={materi.title} />
                      </div>
                    </td>
                  </tr>
                ))}
                {materiList?.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-on-surface-variant">
                      Belum ada materi. Migrasikan data terlebih dahulu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
