import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Language } from '../types';

interface OfflineIndicatorProps {
  language: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-5 left-4 z-50 inline-flex items-center gap-2 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] px-3.5 py-2 text-xs font-medium shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {language === 'en'
          ? 'Offline mode — cached data active'
          : 'Hors ligne — données en cache actives'}
      </span>
    </div>
  );
};
