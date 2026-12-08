'use client';

import { useState, useRef } from 'react';
import { uploadReferensi, uploadReferensiOverwrite } from '../actions';
import Link from 'next/link';
import { 
  Upload, 
  File, 
  X, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Database,
  Layers,
  Book,
  RefreshCw,
  Info
} from 'lucide-react';

const MAX_FILE_SIZE_MB = 50;

function getFileIcon(ext: string) {
  switch (ext.toUpperCase()) {
    case 'PDF': return <FileText className="w-6 h-6 text-red-500" />;
    case 'DOCX':
    case 'DOC': return <FileText className="w-6 h-6 text-blue-500" />;
    case 'ZIP':
    case 'SHP': return <Database className="w-6 h-6 text-amber-500" />;
    case 'XLSX':
    case 'CSV': return <Layers className="w-6 h-6 text-green-500" />;
    default: return <Book className="w-6 h-6 text-primary" />;
  }
}

export default function UploadReferensiForm() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customFileName, setCustomFileName] = useState('');
  const [overwrite, setOverwrite] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileExt = selectedFile?.name.split('.').pop() || '';
  const fileSizeMb = selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : '0';
  const isFileTooLarge = selectedFile ? selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024 : false;

  function handleFileChange(file: File | null) {
    if (!file) return;
    setError(null);
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Ukuran file melebihi batas maksimum ${MAX_FILE_SIZE_MB} MB.`);
    }
    setSelectedFile(file);
    // Auto-fill custom file name
    if (!customFileName) {
      setCustomFileName(file.name);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileChange(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedFile || isFileTooLarge) return;

    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('customFileName', customFileName);

    try {
      const action = overwrite ? uploadReferensiOverwrite : uploadReferensi;
      const result = await action(formData);
      if (result?.error) {
        setError(result.error);
        setIsSubmitting(false);
      }
      // Jika sukses, Next.js akan redirect otomatis dari server action
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan');
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      
      {/* Error Alert */}
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />
          <div>
            <p className="font-semibold text-sm">Upload Gagal</p>
            <p className="text-sm mt-0.5">{error}</p>
          </div>
          <button type="button" onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload Area */}
      <div className="bg-surface-container-low p-6 rounded-2xl border border-surface-variant shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-primary mb-4 border-b border-surface-variant pb-2 flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Pilih File untuk Diunggah
        </h2>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 group ${
            isDragOver
              ? 'border-secondary bg-secondary/5 scale-[1.01]'
              : selectedFile
              ? 'border-green-400 bg-green-50/50'
              : 'border-surface-variant hover:border-secondary/40 hover:bg-secondary/5'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.docx,.doc,.zip,.xlsx,.csv,.shp"
            onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
          />

          {selectedFile ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                {getFileIcon(fileExt)}
              </div>
              <div>
                <p className="font-bold text-on-surface text-lg">{selectedFile.name}</p>
                <p className="text-sm text-on-surface-variant mt-1">
                  <span className="font-mono font-bold uppercase text-xs bg-surface-container px-2 py-0.5 rounded border border-surface-variant mr-2">
                    {fileExt.toUpperCase()}
                  </span>
                  {fileSizeMb} MB
                </p>
                {isFileTooLarge && (
                  <p className="text-xs text-red-600 mt-2 font-medium flex items-center justify-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    File terlalu besar (maks. {MAX_FILE_SIZE_MB} MB)
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setCustomFileName(''); setError(null); }}
                className="text-xs text-on-surface-variant hover:text-red-500 flex items-center gap-1 transition-colors mt-1"
              >
                <X className="w-3.5 h-3.5" />
                Hapus pilihan
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-surface-container rounded-2xl flex items-center justify-center group-hover:bg-secondary/10 transition-colors">
                <Upload className="w-8 h-8 text-on-surface-variant group-hover:text-secondary transition-colors" />
              </div>
              <div>
                <p className="font-bold text-on-surface">Seret & Lepas file ke sini</p>
                <p className="text-sm text-on-surface-variant mt-1">atau <span className="text-secondary font-bold underline underline-offset-2">klik untuk memilih file</span></p>
              </div>
              <p className="text-xs text-on-surface-variant bg-surface-container px-3 py-1.5 rounded-full border border-surface-variant">
                PDF, DOCX, ZIP, XLSX, SHP • Maks. {MAX_FILE_SIZE_MB} MB
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Konfigurasi File */}
      <div className="bg-surface-container-low p-6 rounded-2xl border border-surface-variant shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-primary mb-4 border-b border-surface-variant pb-2 flex items-center gap-2">
          <File className="w-5 h-5" />
          Konfigurasi Penyimpanan
        </h2>

        {/* Nama File Custom */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-on-surface flex items-center gap-1.5">
            Nama File di Storage
            <span className="text-xs text-on-surface-variant font-normal">(opsional, default: nama file asli)</span>
          </label>
          <input
            type="text"
            name="customFileName"
            value={customFileName}
            onChange={(e) => setCustomFileName(e.target.value)}
            placeholder={selectedFile?.name || 'Contoh: modul-dasar-gis.pdf'}
            className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-surface-variant focus:border-primary focus:ring-1 outline-none transition-all text-on-surface font-mono text-sm"
          />
          <p className="text-xs text-on-surface-variant flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 flex-shrink-0" />
            Nama ini digunakan sebagai kunci file di Supabase Storage. Gunakan huruf kecil dan tanda hubung.
          </p>
        </div>

        {/* Opsi Overwrite */}
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-center h-5 mt-0.5">
            <input
              id="overwrite"
              type="checkbox"
              checked={overwrite}
              onChange={(e) => setOverwrite(e.target.checked)}
              className="w-4 h-4 text-amber-500 border-amber-300 rounded focus:ring-amber-400 accent-amber-500"
            />
          </div>
          <div>
            <label htmlFor="overwrite" className="text-sm font-semibold text-amber-800 flex items-center gap-1.5 cursor-pointer">
              <RefreshCw className="w-4 h-4" />
              Timpa (overwrite) jika file sudah ada
            </label>
            <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
              Centang ini jika Anda ingin mengganti file yang sudah ada di storage dengan nama yang sama. Data lama akan hilang permanen.
            </p>
          </div>
        </div>

        {/* Info tambahan */}
        <div className="flex items-start gap-3 p-4 bg-secondary/5 border border-secondary/20 rounded-xl">
          <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-secondary">Setelah upload berhasil:</p>
            <ul className="text-xs text-on-surface-variant mt-1 space-y-1 list-disc list-inside leading-relaxed">
              <li>File akan otomatis muncul di halaman <strong>/referensi</strong> publik</li>
              <li>Metadata judul & deskripsi akan di-generate otomatis dari nama file</li>
              <li>Anda bisa menambahkan metadata custom di file <code>data/referenceData.ts</code></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4 border-t border-surface-variant sticky bottom-4 bg-surface/80 backdrop-blur-md p-4 rounded-2xl shadow-lg border-surface-variant border">
        <Link
          href="/admin/referensi"
          className="px-6 py-3 rounded-xl border border-surface-variant hover:bg-surface-container-lowest text-on-surface-variant font-medium transition-colors"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || !selectedFile || isFileTooLarge}
          className="flex-1 bg-secondary hover:bg-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-6 py-3 rounded-xl transition-colors shadow-sm flex justify-center items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Mengunggah...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Unggah File Referensi
            </>
          )}
        </button>
      </div>
    </form>
  );
}
