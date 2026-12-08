'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useRef, useEffect, useState } from 'react';
import { X, Send, User, Bot, Loader2 } from 'lucide-react';

interface ChatbotEmbedProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatbotEmbed({ isOpen, onClose }: ChatbotEmbedProps) {
  const [input, setInput] = useState('');
  const { messages, sendMessage: sendChatMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });
  const isLoading = status === 'submitted' || status === 'streaming';
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const sendMessage = () => {
    const text = (input || '').trim();
    if (!text || isLoading) return;
    setInput('');
    sendChatMessage({ text });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      className={`fixed bottom-20 right-6 w-[380px] max-w-[calc(100vw-3rem)] h-[580px] max-h-[calc(100vh-6rem)] bg-surface rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ease-in-out z-50 border border-surface-variant origin-bottom-right ${
        isOpen
          ? 'scale-100 opacity-100 translate-y-0 pointer-events-auto'
          : 'scale-95 opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      {/* Header */}
      <div className="bg-primary text-white p-4 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg leading-tight">GeoChat AI</h3>
            <p className="text-xs text-white/80">Asisten Geospasial Interaktif</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-container-lowest">
        {messages.length === 0 && (
          <div className="text-center text-on-surface-variant mt-10">
            <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">
              Halo! Saya GeoChat.<br />
              Tanyakan apa saja seputar materi Geospasial.
            </p>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-3 max-w-[90%] ${m.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                m.role === 'user'
                  ? 'bg-secondary text-white'
                  : 'bg-primary-container text-on-primary-container'
              }`}
            >
              {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            {/* Message Bubble */}
            <div
              className={`p-3 rounded-2xl text-sm ${
                m.role === 'user'
                  ? 'bg-primary text-white rounded-tr-sm'
                  : 'bg-surface-container-low text-on-surface border border-surface-variant rounded-tl-sm'
              }`}
            >
              <div className="space-y-2">
                {m.parts && m.parts.map((part, idx) => {
                  if (part.type === 'text') {
                    return (
                      <div
                        key={idx}
                        className="prose prose-sm prose-p:leading-relaxed max-w-none"
                        dangerouslySetInnerHTML={{ __html: (part.text || '').replace(/\n/g, '<br/>') }}
                      />
                    );
                  }
                  if (part.type === 'reasoning') {
                    return (
                      <div key={idx} className="text-xs opacity-75 border-l-2 border-primary/30 pl-2 italic">
                        {part.text}
                      </div>
                    );
                  }
                  if (part.type === 'dynamic-tool' || part.type.startsWith('tool-')) {
                    const toolPart = part as any;
                    const isDone = toolPart.state === 'output-available' || toolPart.state === 'output-error' || toolPart.state === 'output-denied';
                    return (
                      <div key={toolPart.toolCallId || idx} className="italic opacity-70 text-xs flex items-center gap-2 mt-1">
                        {isDone ? (
                          <span className="text-green-600 dark:text-green-400">✓ Selesai memuat {toolPart.type === 'dynamic-tool' ? toolPart.toolName : toolPart.type.replace('tool-', '')}</span>
                        ) : (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin text-primary" />
                            <span>Sedang mencari materi...</span>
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
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-surface border-t border-surface-variant flex-shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tanyakan materi geografi..."
            className="flex-1 px-4 py-2 bg-surface-container-low border border-surface-variant rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-on-surface"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={sendMessage}
            disabled={isLoading}
            className="p-3 bg-primary text-white rounded-full hover:bg-primary-fixed-dim transition-colors disabled:opacity-50 flex items-center justify-center"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
