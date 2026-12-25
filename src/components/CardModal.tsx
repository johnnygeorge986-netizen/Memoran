import React, { useMemo, useState } from 'react';
import { Download, X } from 'lucide-react';
import { renderBirthdayCardToDataUrl } from '../utils/exportUtils';
import type { Language } from '../types';

interface CardModalProps {
  open: boolean;
  personName: string;
  dateLabel: string;
  initialMessage: string;
  senderName: string;
  language: Language;
  onClose: () => void;
}

export const CardModal: React.FC<CardModalProps> = ({
  open,
  personName,
  dateLabel,
  initialMessage,
  senderName,
  language,
  onClose,
}) => {
  const [theme, setTheme] = useState<'midnight' | 'ivory' | 'gold'>('midnight');
  const [message, setMessage] = useState(
    initialMessage ||
      (language === 'en'
        ? 'Wishing you peace, health, joy, and beautiful memories in this new year.'
        : 'Que cette nouvelle année t’apporte paix, santé, joie profonde et des souvenirs inoubliables.')
  );
  const [signature, setSignature] = useState(senderName);

  const previewUrl = useMemo(() => {
    if (!open) return '';
    return renderBirthdayCardToDataUrl({
      personName,
      dateLabel,
      message,
      senderName: signature,
      theme,
    });
  }, [open, personName, dateLabel, message, signature, theme]);

  if (!open) return null;

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `carte-${personName.toLowerCase().replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D2C]/65 backdrop-blur-sm p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-modal-title"
    >
      <div className="bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#101D2C]/8 dark:border-white/10">
          <h2 id="card-modal-title" className="font-display text-xl font-semibold">
            {language === 'en' ? 'Personalized birthday card' : "Carte d'anniversaire personnalisée"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'en' ? 'Close card studio' : 'Fermer'}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EFECE4] dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 overflow-y-auto">
          <div className="flex items-center justify-center bg-[#EFECE4]/60 dark:bg-[#0B141F] rounded-2xl p-4">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`Carte pour ${personName}`}
                className="max-h-[460px] w-auto rounded-xl shadow-lg"
              />
            ) : null}
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <p className="text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-2">
                {language === 'en' ? 'Card style' : 'Ambiance de la carte'}
              </p>
              <div className="flex items-center gap-2">
                {([
                  ['midnight', language === 'en' ? 'Midnight' : 'Nuit profonde'],
                  ['ivory', language === 'en' ? 'Ivory' : 'Blanc cassé'],
                  ['gold', language === 'en' ? 'Warm gold' : 'Or doux'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTheme(key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                      theme === key
                        ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
                        : 'bg-[#EFECE4] dark:bg-white/8 text-[#5F6873] dark:text-[#B4BAC3]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="card-message" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Message on card' : 'Votre souhait sur la carte'}
              </label>
              <textarea
                id="card-message"
                rows={6}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm resize-none leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="card-sender" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Signature' : 'Signature'}
              </label>
              <input
                id="card-sender"
                type="text"
                maxLength={60}
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              />
            </div>

            <div className="mt-auto pt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium hover:opacity-90 transition-opacity min-h-[46px]"
              >
                <Download className="w-4 h-4" />
                {language === 'en' ? 'Download PNG card' : 'Télécharger la carte PNG'}
              </button>
            </div>
            <p className="text-xs text-[#8C929B]">
              {language === 'en'
                ? 'Generated locally in high resolution (1080 × 1350), ready to share on WhatsApp or print.'
                : 'Générée en haute résolution (1080 × 1350), prête à partager sur WhatsApp ou imprimer.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
