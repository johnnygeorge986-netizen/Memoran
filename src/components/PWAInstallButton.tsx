import React, { useState } from 'react';
import { Check, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types';

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'sidebar' | 'compact' | 'card' | 'welcome';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const isEn = language === 'en';

  const handleAction = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  // In Settings card mode, always show installation status or guidance
  if (variant === 'card') {
    return (
      <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#B89347] dark:text-[#D8B66C] shrink-0" />
            <span>{isEn ? 'Install memorAn' : 'Installer memorAn'}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#5F6873] dark:text-[#B4BAC3] max-w-xl">
            {isInstalled
              ? isEn
                ? 'memorAn is installed on this device and works in standalone mode.'
                : 'memorAn est déjà installée sur cet appareil et s’ouvre comme une application.'
              : isEn
                ? 'Lightweight app mode with offline cache and instant launch from your home screen or desktop.'
                : 'Application légère avec cache hors ligne et lancement instantané depuis votre écran d’accueil ou bureau.'}
          </p>
        </div>

        <div className="shrink-0">
          {isInstalled ? (
            <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F8A6B]/12 text-[#336148] dark:text-[#98D2B2] text-xs font-medium whitespace-nowrap">
              <Check className="w-3.5 h-3.5 shrink-0" />
              {isEn ? 'Installed' : 'Installée'}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleAction}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-xs font-semibold hover:opacity-92 transition-opacity whitespace-nowrap min-h-[42px]"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              {isInstallable
                ? isEn
                  ? 'Install app'
                  : 'Installer l’application'
                : isIOS
                  ? isEn
                    ? 'Install on iPhone / iPad'
                    : 'Installer sur iPhone / iPad'
                  : isEn
                    ? 'How to install'
                    : 'Comment installer'}
            </button>
          )}
        </div>

        {showGuide && (
          <InstallGuideModal isEn={isEn} isIOS={isIOS} onClose={() => setShowGuide(false)} />
        )}
      </section>
    );
  }

  // Hide chrome buttons when already installed in standalone mode
  if (isInstalled) {
    return null;
  }

  // For compact/sidebar/welcome, show only when browser can prompt or on iOS
  if (!isInstallable && !isIOS) {
    return null;
  }

  if (variant === 'sidebar') {
    return (
      <>
        <button
          type="button"
          onClick={handleAction}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F3E9D2]/70 dark:bg-[#D8B66C]/14 text-[#101D2C] dark:text-[#F3E9D2] hover:bg-[#F3E9D2] dark:hover:bg-[#D8B66C]/22 text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0 text-[#B89347] dark:text-[#D8B66C]" />
          <span>{isEn ? 'Install app' : 'Installer l’app'}</span>
        </button>
        {showGuide && (
          <InstallGuideModal isEn={isEn} isIOS={isIOS} onClose={() => setShowGuide(false)} />
        )}
      </>
    );
  }

  if (variant === 'welcome') {
    return (
      <>
        <button
          type="button"
          onClick={handleAction}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B89347] dark:text-[#D8B66C] hover:underline whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Install app' : 'Installer'}</span>
        </button>
        {showGuide && (
          <InstallGuideModal isEn={isEn} isIOS={isIOS} onClose={() => setShowGuide(false)} />
        )}
      </>
    );
  }

  // Compact mobile header variant
  return (
    <>
      <button
        type="button"
        onClick={handleAction}
        aria-label={isEn ? 'Install memorAn app' : 'Installer l’application memorAn'}
        className="w-10 h-10 rounded-full flex items-center justify-center text-[#101D2C] dark:text-[#D8B66C] hover:bg-[#EFECE4] dark:hover:bg-white/10"
      >
        <Download className="w-4 h-4" />
      </button>
      {showGuide && (
        <InstallGuideModal isEn={isEn} isIOS={isIOS} onClose={() => setShowGuide(false)} />
      )}
    </>
  );
};

interface InstallGuideModalProps {
  isEn: boolean;
  isIOS: boolean;
  onClose: () => void;
}

const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ isEn, isIOS, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D2C]/60 backdrop-blur-sm p-4"
    role="dialog"
    aria-modal="true"
  >
    <div className="bg-white dark:bg-[#132234] rounded-3xl max-w-sm w-full p-6 border border-[#101D2C]/10 dark:border-white/10 shadow-xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
          {isIOS
            ? isEn
              ? 'Install on iPhone / iPad'
              : 'Installer sur iPhone / iPad'
            : isEn
              ? 'Install memorAn'
              : 'Installer memorAn'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Close' : 'Fermer'}
          className="p-1.5 rounded-full hover:bg-[#EFECE4] dark:hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {isIOS ? (
        <ol className="space-y-2.5 text-sm text-[#4F5965] dark:text-[#C5CBD3] leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="font-semibold text-[#B89347] dark:text-[#D8B66C]">1.</span>
            <span>
              {isEn ? 'Tap the ' : 'Appuyez sur le bouton '}
              <strong className="inline-flex items-center gap-1 text-[#101D2C] dark:text-[#F4F2EC]">
                <Share className="w-3.5 h-3.5" />
                {isEn ? 'Share' : 'Partager'}
              </strong>
              {isEn ? ' button in Safari.' : ' dans Safari.'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold text-[#B89347] dark:text-[#D8B66C]">2.</span>
            <span>
              {isEn ? 'Select ' : 'Choisissez '}
              <strong className="text-[#101D2C] dark:text-[#F4F2EC]">
                {isEn ? 'Add to Home Screen' : 'Sur l’écran d’accueil'}
              </strong>
              .
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold text-[#B89347] dark:text-[#D8B66C]">3.</span>
            <span>{isEn ? 'Confirm with Add.' : 'Validez avec Ajouter.'}</span>
          </li>
        </ol>
      ) : (
        <ol className="space-y-2.5 text-sm text-[#4F5965] dark:text-[#C5CBD3] leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="font-semibold text-[#B89347] dark:text-[#D8B66C]">1.</span>
            <span>
              {isEn
                ? 'Open your browser menu (or click the install icon in the address bar).'
                : 'Ouvrez le menu de votre navigateur (ou l’icône d’installation dans la barre d’adresse).'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold text-[#B89347] dark:text-[#D8B66C]">2.</span>
            <span>
              {isEn ? 'Choose ' : 'Sélectionnez '}
              <strong className="text-[#101D2C] dark:text-[#F4F2EC]">
                {isEn ? 'Install app / Add to Home screen' : 'Installer l’application / Ajouter à l’écran d’accueil'}
              </strong>
              .
            </span>
          </li>
        </ol>
      )}

      <button
        type="button"
        onClick={onClose}
        className="w-full py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium"
      >
        {isEn ? 'Got it' : 'Compris'}
      </button>
    </div>
  </div>
);
