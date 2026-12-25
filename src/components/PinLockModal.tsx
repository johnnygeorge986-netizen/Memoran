import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { hashPinSimple } from '../utils/countdown';
import { MemorAnLogo } from './Logo';

interface PinLockModalProps {
  expectedHash: string;
  onUnlock: () => void;
  language: 'fr' | 'en';
}

export const PinLockModal: React.FC<PinLockModalProps> = ({ expectedHash, onUnlock, language }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length === 4) {
      if (hashPinSimple(next) === expectedHash) {
        onUnlock();
      } else {
        setTimeout(() => {
          setPin('');
          setError(language === 'en' ? 'Incorrect PIN code.' : 'Code PIN incorrect.');
        }, 120);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  return (
    <div className="fixed inset-0 z-[70] bg-[#101D2C] text-[#F8F7F3] flex items-center justify-center p-6">
      <div className="w-full max-w-xs flex flex-col items-center text-center">
        <MemorAnLogo inverted size={40} />
        <div className="mt-8 w-12 h-12 rounded-full border border-[#D8B66C]/40 flex items-center justify-center text-[#D8B66C]">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-medium">
          {language === 'en' ? 'Privacy Mode' : 'Mode confidentialité'}
        </h1>
        <p className="mt-1.5 text-sm text-[#A5B0BD]">
          {language === 'en' ? 'Enter your 4-digit PIN to open memorAn.' : 'Saisissez votre code PIN à 4 chiffres.'}
        </p>

        <div className="mt-6 flex items-center gap-4" aria-label="PIN progress">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                idx < pin.length ? 'bg-[#D8B66C] border-[#D8B66C]' : 'border-[#8C929B]/60'
              }`}
            />
          ))}
        </div>

        <p className="h-5 mt-3 text-xs text-[#E58D8D]" role="alert">
          {error}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-3 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key, i) => {
            if (key === '') return <div key={i} />;
            if (key === 'del') {
              return (
                <button
                  key={i}
                  type="button"
                  onClick={handleBackspace}
                  aria-label={language === 'en' ? 'Erase' : 'Effacer'}
                  className="h-14 rounded-2xl text-sm font-medium text-[#C3CBD4] hover:bg-white/10 transition-colors"
                >
                  {language === 'en' ? 'Del' : 'Eff.'}
                </button>
              );
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleDigit(key)}
                className="h-14 rounded-2xl bg-white/8 hover:bg-white/15 active:scale-95 transition-all font-display text-2xl tabular-nums"
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
