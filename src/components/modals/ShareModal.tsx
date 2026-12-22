import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Copy, Check, MessageCircle, Send, Twitter, Code } from 'lucide-react';

export const ShareModal: React.FC = () => {
  const { isShareModalOpen, setIsShareModalOpen, shareTarget, settings } = useApp();
  const [copied, setCopied] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);

  if (!isShareModalOpen || !shareTarget) return null;

  const currentUrl = shareTarget.url;
  const embedCode = `<iframe width="560" height="315" src="${currentUrl}" frameborder="0" allowfullscreen></iframe>`;

  const copyToClipboard = (text: string, isEmbed: boolean = false) => {
    navigator.clipboard.writeText(text);
    if (isEmbed) {
      setEmbedCopied(true);
      setTimeout(() => setEmbedCopied(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="max-w-md w-full bg-[#181818] border border-neutral-800 rounded-2xl shadow-2xl p-6 text-neutral-200 animate-in fade-in zoom-in-95 duration-150">
        
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
          <h3 className="font-bold text-white text-base">Compartilhar Vídeo</h3>
          <button
            onClick={() => setIsShareModalOpen(false)}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-neutral-400 mb-4 font-medium line-clamp-1">
          {shareTarget.title}
        </p>

        {/* Social Share Buttons */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareTarget.title + ' ' + currentUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-neutral-300 hover:text-emerald-400 transition-colors text-xs"
          >
            <MessageCircle className="w-5 h-5 text-emerald-400" />
            <span>WhatsApp</span>
          </a>

          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(shareTarget.title)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-sky-500/50 hover:bg-sky-500/10 text-neutral-300 hover:text-sky-400 transition-colors text-xs"
          >
            <Send className="w-5 h-5 text-sky-400" />
            <span>Telegram</span>
          </a>

          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTarget.title)}&url=${encodeURIComponent(currentUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-600 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors text-xs"
          >
            <Twitter className="w-5 h-5" />
            <span>X (Twitter)</span>
          </a>
        </div>

        {/* Copy Link Input */}
        <div className="mb-4">
          <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
            Link Direto
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={currentUrl}
              className="flex-1 bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-xs text-neutral-300 font-mono select-all focus:outline-none"
            />
            <button
              onClick={() => copyToClipboard(currentUrl)}
              style={{ backgroundColor: copied ? '#10B981' : settings.primaryColor }}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
        </div>

        {/* Embed code snippet */}
        <div>
          <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Code className="w-3.5 h-3.5" /> Código de Incorporação (Embed)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={embedCode}
              className="flex-1 bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-xs text-neutral-400 font-mono truncate select-all focus:outline-none"
            />
            <button
              onClick={() => copyToClipboard(embedCode, true)}
              className="px-3 py-2 rounded-xl border border-neutral-700 hover:bg-neutral-800 text-xs font-semibold text-neutral-200 transition-colors"
            >
              {embedCopied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
