import { requireAdmin } from '@/lib/auth/requireAdmin';
import Link from 'next/link';
import DeleteReferensiButton from './DeleteReferensiButton';
import { 
  FileText, 
  Database, 
  Layers, 
  Book, 
  Upload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Eye
} from 'lucide-react';

export const revalidate = 0;

function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return 'N/A';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function getFileIcon(ext: string) {
  switch (ext.toUpperCase()) {
    case 'PDF': return <FileText className="w-5 h-5 text-red-500" />;
    case 'DOCX':
    case 'DOC': return <FileText className="w-5 h-5 text-blue-500" />;
    case 'ZIP':
    case 'SHP': return <Database className="w-5 h-5 text-amber-500" />;
    case 'XLSX':
    case 'CSV': return <Layers className="w-5 h-5 text-green-500" />;
    default: return <Book className="w-5 h-5 text-primary" />;
  }
}

function getFileBadgeClass(ext: string): string {
  switch (ext.toUpperCase()) {
    case 'PDF': return 'bg-red-100 text-red-700 border-red-200';
    case 'DOCX':
    case 'DOC': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'ZIP':
    case 'SHP': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'XLSX':
    case 'CSV': return 'bg-green-100 text-green-700 border-green-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export default async function AdminReferensiPage({
  searchParams,
}: {
  searchParams: { success?: string; error?: string };
}) {
  const { supabase } = await requireAdmin('/admin/referensi');

  // Ambil daftar file dari Supabase Storage bucket "referensi"
  const { data: files, error } = await supabase.storage
    .from('referensi')
    .list('', { sortBy: { column: 'name', order: 'asc' } });

  // Dapatkan URL publik
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2">Kelola Referensi</h1>
          <p className="text-on-surface-variant">
            Manajemen file di Supabase Storage bucket{' '}
            <code className="bg-surface-container px-2 py-0.5 rounded text-sm border border-surface-variant">
              referensi
            </code>
          </p>
        </div>

        <Link
          href="/admin/referensi/tambah"
          className="bg-secondary hover:bg-secondary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Upload File Baru
        </Link>
      </div>

      {/* Toast Success / Error */}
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

      {/* Stats Bar */}
      {files && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
            <p className="text-2xl font-bold text-primary">{files.length}</p>
            <p className="text-xs text-on-surface-variant mt-1">Total File</p>
          </div>
          <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
            <p className="text-2xl font-bold text-red-500">
              {files.filter(f => f.name.toLowerCase().endsWith('.pdf')).length}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">PDF</p>
          </div>
          <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
            <p className="text-2xl font-bold text-amber-500">
              {files.filter(f => f.name.toLowerCase().endsWith('.zip') || f.name.toLowerCase().endsWith('.shp')).length}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">ZIP / SHP</p>
          </div>
          <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-variant">
            <p className="text-2xl font-bold text-blue-500">
              {files.filter(f => f.name.toLowerCase().endsWith('.docx') || f.name.toLowerCase().endsWith('.doc')).length}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">DOCX</p>
          </div>
        </div>
      )}

      {/* Tabel File */}
      {error ? (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm">Gagal memuat file dari Supabase Storage</p>
            <p className="text-xs mt-0.5">{error.message}</p>
          </div>
        </div>
      ) : (
        <div className="bg-surface-container-low rounded-2xl border border-surface-variant overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container border-b border-surface-variant">
                  <th className="p-4 font-semibold text-on-surface">File</th>
                  <th className="p-4 font-semibold text-on-surface">Tipe</th>
                  <th className="p-4 font-semibold text-on-surface">Ukuran</th>
                  <th className="p-4 font-semibold text-on-surface">Terakhir Diubah</th>
                  <th className="p-4 font-semibold text-on-surface text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-variant">
                {files && files.length > 0 ? (
                  files.map((file) => {
                    const ext = file.name.split('.').pop() || '';
                    const publicUrl = supabaseUrl
                      ? `${supabaseUrl}/storage/v1/object/public/referensi/${encodeURIComponent(file.name)}`
                      : '#';
                    const updatedAt = file.updated_at
                      ? new Date(file.updated_at).toLocaleDateString('id-ID', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        })
                      : '-';

                    return (
                      <tr
                        key={file.id || file.name}
                        className="hover:bg-surface-container-lowest transition-colors group"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-surface-container rounded-xl flex items-center justify-center flex-shrink-0 border border-surface-variant">
                              {getFileIcon(ext)}
                            </div>
                            <div>
                              <p className="font-medium text-on-surface text-sm group-hover:text-secondary transition-colors leading-tight">
                                {file.name}
                              </p>
                              <p className="text-xs text-on-surface-variant mt-0.5 font-mono">
                                {file.id?.slice(0, 8) || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${getFileBadgeClass(ext)}`}
                          >
                            {ext.toUpperCase() || '?'}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-on-surface-variant font-mono">
                          {formatFileSize(file.metadata?.size || 0)}
                        </td>
                        <td className="p-4 text-sm text-on-surface-variant">{updatedAt}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <a
                              href={publicUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-secondary/10 hover:bg-secondary/20 text-secondary text-sm font-medium rounded-lg transition-colors border border-secondary/20"
                              title="Lihat file"
                            >
                              <Eye className="w-4 h-4" />
                              Lihat
                            </a>
                            <a
                              href={publicUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={file.name}
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-medium rounded-lg transition-colors border border-surface-variant"
                              title="Buka di tab baru"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <DeleteReferensiButton fileName={file.name} />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 bg-surface-container rounded-2xl flex items-center justify-center">
                          <Database className="w-8 h-8 text-on-surface-variant opacity-30" />
                        </div>
                        <div>
                          <p className="font-semibold text-on-surface">Storage Kosong</p>
                          <p className="text-sm text-on-surface-variant mt-1">
                            Belum ada file di bucket referensi.
                          </p>
                        </div>
                        <Link
                          href="/admin/referensi/tambah"
                          className="px-5 py-2.5 bg-secondary text-white rounded-xl font-medium text-sm flex items-center gap-2 hover:bg-secondary/90 transition-colors"
                        >
                          <Upload className="w-4 h-4" />
                          Upload File Pertama
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer Info */}
      {files && files.length > 0 && (
        <p className="text-xs text-on-surface-variant text-center mt-6">
          Menampilkan {files.length} file dari Supabase Storage bucket{' '}
          <code className="bg-surface-container px-1.5 py-0.5 rounded border border-surface-variant">referensi</code>
        </p>
      )}
    </div>
  );
}
