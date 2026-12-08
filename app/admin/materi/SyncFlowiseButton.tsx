'use client';

import { useState } from 'react';

type SyncStatus = 'idle' | 'previewing' | 'syncing' | 'success' | 'error';

interface PreviewData {
  message: string;
  config: { flowiseHost: string; chatflowId: string };
  documents: { title: string; category: string; level: string; textLength: number; preview: string }[];
  totalCharacters: number;
}

export default function SyncFlowiseButton() {
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handlePreview = async () => {
    setStatus('previewing');
    setMessage('');
    try {
      const res = await fetch('/api/sync-flowise');
      const data = await res.json();
      if (data.success) {
        setPreview(data);
        setShowPreview(true);
        setStatus('idle');
      } else {
        setMessage(`❌ ${data.error}`);
        setStatus('error');
      }
    } catch (err: any) {
      setMessage(`❌ Gagal preview: ${err.message}`);
      setStatus('error');
    }
  };

  const handleSync = async () => {
    if (!confirm('Anda yakin ingin sync semua materi ke Flowise AI? Proses ini akan mengganti data di vector store.')) return;
    
    setStatus('syncing');
    setMessage('');
    setShowPreview(false);
    try {
      const res = await fetch('/api/sync-flowise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'upsert' }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`✅ ${data.message}`);
        setStatus('success');
      } else {
        setMessage(`❌ ${data.error}`);
        setStatus('error');
      }
    } catch (err: any) {
      setMessage(`❌ Gagal sync: ${err.message}`);
      setStatus('error');
    }
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-surface-variant p-6 space-y-4">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-secondary/10 text-secondary rounded-xl flex items-center justify-center flex-shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 16h5v5" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-on-surface text-lg">Sync Materi ke Flowise AI</h3>
          <p className="text-on-surface-variant text-sm mt-1">
            Sinkronkan semua data materi dari database ke vector store Flowise agar chatbot AI 
            selalu menggunakan materi terbaru.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handlePreview}
          disabled={status === 'previewing' || status === 'syncing'}
          className="px-5 py-2.5 bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-medium rounded-xl transition-colors border border-surface-variant disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'previewing' ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-on-surface-variant border-t-transparent rounded-full animate-spin" />
              Memuat Preview...
            </span>
          ) : '👁️ Preview Data'}
        </button>
        <button
          onClick={handleSync}
          disabled={status === 'syncing' || status === 'previewing'}
          className="px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-medium rounded-xl transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'syncing' ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Meng-sync...
            </span>
          ) : '🔄 Sync ke Flowise'}
        </button>
      </div>

      {/* Status Message */}
      {message && (
        <div className={`p-4 rounded-xl text-sm font-medium ${
          status === 'success' 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      {/* Preview Panel */}
      {showPreview && preview && (
        <div className="border border-surface-variant rounded-xl overflow-hidden">
          <div className="bg-surface-container px-4 py-3 flex justify-between items-center">
            <div>
              <span className="font-semibold text-on-surface text-sm">
                📋 Preview: {preview.documents.length} materi
              </span>
              <span className="text-on-surface-variant text-xs ml-2">
                ({(preview.totalCharacters / 1024).toFixed(1)} KB total)
              </span>
            </div>
            <button 
              onClick={() => setShowPreview(false)}
              className="text-on-surface-variant hover:text-on-surface text-sm"
            >
              ✕
            </button>
          </div>
          <div className="divide-y divide-surface-variant max-h-80 overflow-y-auto">
            {preview.documents.map((doc, i) => (
              <div key={i} className="px-4 py-3 hover:bg-surface-container-lowest transition-colors">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-on-surface text-sm">{doc.title}</span>
                  <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">{doc.category}</span>
                  <span className="text-xs text-on-surface-variant">{doc.level}</span>
                </div>
                <p className="text-xs text-on-surface-variant line-clamp-2">{doc.preview}</p>
                <span className="text-xs text-on-surface-variant/50 mt-1 block">{doc.textLength} karakter</span>
              </div>
            ))}
          </div>
          <div className="bg-surface-container px-4 py-2 text-xs text-on-surface-variant">
            Host: <code className="bg-surface-container-high px-1.5 py-0.5 rounded">{preview.config.flowiseHost}</code>
            {' • '}
            Chatflow: <code className="bg-surface-container-high px-1.5 py-0.5 rounded">{preview.config.chatflowId.substring(0, 8)}...</code>
          </div>
        </div>
      )}
    </div>
  );
}
