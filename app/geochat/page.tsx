'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useRef, useEffect, useState, useCallback } from 'react';
import { Send, User, Bot, Loader2, MessageSquare } from 'lucide-react';

export default function GeoChatPage() {
  // Input dikelola sendiri dengan useState agar tidak pernah undefined
  const [text, setText] = useState('');

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });
  const isLoading = status === 'submitted' || status === 'streaming';

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScroll = useRef(true);
  const prevMessageCount = useRef(0);

  // Track apakah user sudah scroll ke atas (agar tidak dipaksa scroll bawah)
  const handleScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const distFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    shouldAutoScroll.current = distFromBottom < 120;
  }, []);

  useEffect(() => {
    const newCount = messages.length;
    // Selalu scroll ke bawah ketika pesan baru ditambahkan (user kirim pesan)
    if (newCount > prevMessageCount.current) {
      shouldAutoScroll.current = true;
    }
    prevMessageCount.current = newCount;

    if (shouldAutoScroll.current && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setText('');
    await sendMessage({ text: trimmed });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Filter teks narasi pra-tool-call agar tidak bocor ke UI
  // Teks yang muncul SEBELUM tool call terakhir disembunyikan (itu narasi internal model)
  const filterPartsForDisplay = (parts: any[]) => {
    if (!parts) return [];
    const hasToolParts = parts.some(
      (p: any) => p.type === 'dynamic-tool' || (p.type as string)?.startsWith('tool-')
    );
    if (!hasToolParts) return parts;

    // Temukan index tool call terakhir
    let lastToolIdx = -1;
    parts.forEach((p: any, i: number) => {
      if (p.type === 'dynamic-tool' || (p.type as string)?.startsWith('tool-')) {
        lastToolIdx = i;
      }
    });

    return parts.filter((part: any, idx: number) => {
      // Selalu tampilkan tool parts
      if (part.type === 'dynamic-tool' || (part.type as string)?.startsWith('tool-')) return true;
      // Sembunyikan teks yang muncul SEBELUM tool call terakhir (narasi internal)
      if (part.type === 'text' && idx < lastToolIdx) return false;
      return true;
    });
  };

  const suggestions = [
    'Apa itu Sistem Informasi Geografis?',
    'Jelaskan jenis-jenis peta',
    'Apa itu penginderaan jauh?',
    'Tampilkan semua materi GeoEdu',
  ];

  // Render teks markdown secara manual (bold, bullet, heading)
  const renderMarkdown = (rawText: string) => {
    const applyInline = (s: string) =>
      s
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/`(.+?)`/g, '<code class="bg-black/10 px-1 rounded text-xs font-mono">$1</code>');

    const lines = rawText.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: { text: string; ordered: boolean }[] = [];
    let isOrdered = false;

    const flushList = (key: string) => {
      if (listItems.length === 0) return;
      if (isOrdered) {
        elements.push(
          <ol key={key} className="list-decimal list-inside space-y-1 my-2 pl-2">
            {listItems.map((item, i) => (
              <li key={i} className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: applyInline(item.text) }} />
            ))}
          </ol>
        );
      } else {
        elements.push(
          <ul key={key} className="list-disc list-inside space-y-1 my-2 pl-2">
            {listItems.map((item, i) => (
              <li key={i} className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: applyInline(item.text) }} />
            ))}
          </ul>
        );
      }
      listItems = [];
    };

    lines.forEach((line, i) => {
      const trimmed = line.trim();

      if (/^#{1,3}\s/.test(trimmed)) {
        flushList(`list-${i}`);
        const level = trimmed.match(/^(#{1,3})/)?.[1].length || 1;
        const headingText = trimmed.replace(/^#{1,3}\s/, '');
        const cls =
          level === 1
            ? 'text-base font-bold mt-3 mb-1'
            : level === 2
              ? 'text-sm font-bold mt-2 mb-1'
              : 'text-sm font-semibold mt-1';
        elements.push(
          <p key={i} className={cls} dangerouslySetInnerHTML={{ __html: applyInline(headingText) }} />
        );
      } else if (/^[-*]\s/.test(trimmed)) {
        if (listItems.length > 0 && isOrdered) flushList(`list-${i}`);
        isOrdered = false;
        listItems.push({ text: trimmed.replace(/^[-*]\s/, ''), ordered: false });
      } else if (/^\d+\.\s/.test(trimmed)) {
        if (listItems.length > 0 && !isOrdered) flushList(`list-${i}`);
        isOrdered = true;
        listItems.push({ text: trimmed.replace(/^\d+\.\s/, ''), ordered: true });
      } else if (trimmed === '') {
        flushList(`list-${i}`);
      } else {
        flushList(`list-${i}`);
        elements.push(
          <p
            key={i}
            className="text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: applyInline(trimmed) }}
          />
        );
      }
    });
    flushList('list-end');

    return <div className="space-y-1">{elements}</div>;
  };

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>

      {/* Header */}
      <div className="bg-primary text-white px-6 py-4 flex items-center gap-4 flex-shrink-0">
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
          <Bot className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-xl leading-tight">GeoChat AI</h1>
          <p className="text-sm text-white/70">Asisten Geospasial Interaktif</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${error ? 'bg-red-400' : 'bg-green-400 animate-pulse'}`} />
          <span className="text-sm text-white/70">{error ? 'Error' : 'Online'}</span>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-6 bg-surface-container-lowest"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 max-w-2xl mx-auto">
            <div className="w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center">
              <MessageSquare className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-2xl text-on-surface mb-2">Halo! Saya GeoChat</h2>
              <p className="text-on-surface-variant">
                Saya siap membantu menjawab pertanyaan seputar materi Geospasial, GIS, Pemetaan, dan topik lainnya di GeoEdu.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full mt-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setText(''); sendMessage({ text: s }); }}
                  className="text-left p-3 rounded-xl border border-surface-variant bg-surface hover:bg-primary-fixed hover:border-primary/30 transition-colors text-sm text-on-surface"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="max-w-3xl mx-auto mb-4 p-4 bg-error-container text-on-error-container rounded-xl text-sm">
            <strong>Error API:</strong> {error.message}
          </div>
        )}

        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-secondary text-white' : 'bg-primary-container text-on-primary-container'
                }`}>
                {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`max-w-[75%] p-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user'
                  ? 'bg-primary text-white rounded-tr-sm'
                  : 'bg-surface-container-low text-on-surface border border-surface-variant rounded-tl-sm'
                }`}>
                <div className="space-y-2">
                  {m.parts && filterPartsForDisplay(m.parts).map((part: any, idx: number) => {
                    // Teks biasa dari AI
                    if (part.type === 'text') {
                      if (!part.text || part.text.trim() === '') return null;
                      if (m.role === 'user') {
                        return <span key={idx}>{part.text}</span>;
                      }
                      return <div key={idx}>{renderMarkdown(part.text)}</div>;
                    }

                    // Reasoning (thinking)
                    if (part.type === 'reasoning') {
                      return (
                        <div key={idx} className="text-xs opacity-75 border-l-2 border-primary/30 pl-2 italic">
                          {(part as any).text}
                        </div>
                      );
                    }

                    // Tool call (dynamic-tool atau tool-*)
                    if (part.type === 'dynamic-tool' || (part.type as string).startsWith('tool-')) {
                      const toolPart = part as any;
                      const isDone =
                        toolPart.state === 'output-available' ||
                        toolPart.state === 'output-error' ||
                        toolPart.state === 'output-denied';
                      const rawName = toolPart.toolName || (part.type as string).replace('tool-', '');
                      const friendlyName =
                        rawName === 'cari_materi_geoedu' ? 'detail materi' : 'daftar materi';
                      return (
                        <div
                          key={toolPart.toolCallId || idx}
                          className="italic opacity-70 text-xs flex items-center gap-2 mt-1"
                        >
                          {isDone ? (
                            <span className="text-green-600 dark:text-green-400">
                              ✓ Selesai memuat {friendlyName}
                            </span>
                          ) : (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin text-primary" />
                              <span>Sedang mencari {friendlyName}...</span>
                            </>
                          )}
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-4">
              <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="p-4 rounded-2xl rounded-tl-sm bg-surface-container-low border border-surface-variant">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 border-t border-surface-variant bg-surface p-4">
        <div className="flex gap-3 max-w-3xl mx-auto">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tanyakan seputar materi geografi..."
            className="flex-1 px-5 py-3 bg-surface-container-low border border-surface-variant rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
            disabled={isLoading}
            autoComplete="off"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || text.trim().length === 0}
            className="px-5 py-3 bg-primary text-white rounded-full hover:bg-primary-container transition-colors disabled:opacity-40 flex items-center gap-2 font-medium text-sm"
          >
            {isLoading
              ? <Loader2 className="w-5 h-5 animate-spin" />
              : <><Send className="w-4 h-4" />Kirim</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
