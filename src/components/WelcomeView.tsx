import React from 'react';
import { ArrowRight, CalendarHeart, Clock, Lock, Sparkles } from 'lucide-react';
import { MemorAnLogo } from './Logo';
import { PWAInstallButton } from './PWAInstallButton';
import { DEMO_HERO_IMAGE } from '../data/demoData';
import type { Language } from '../types';
import { getTranslations } from '../utils/i18n';

interface WelcomeViewProps {
  language: Language;
  onSignInGoogle: () => void;
  onStartDemo: () => void;
  authLoading: boolean;
  authError: string;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  language,
  onSignInGoogle,
  onStartDemo,
  authLoading,
  authError,
}) => {
  const t = getTranslations(language);

  return (
    <div className="min-h-screen bg-[#F8F7F3] dark:bg-[#0B141F] text-[#101D2C] dark:text-[#F4F2EC] flex flex-col">
      <header className="w-full max-w-7xl mx-auto px-6 sm:px-10 py-6 flex items-center justify-between gap-4">
        <MemorAnLogo size={34} />
        <div className="flex items-center gap-4">
          <PWAInstallButton language={language} variant="welcome" />
          <button
            type="button"
            onClick={onStartDemo}
            className="text-sm font-medium text-[#101D2C] dark:text-[#F4F2EC] hover:text-[#B89347] dark:hover:text-[#D8B66C] transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'en' ? 'Try demo' : 'Découvrir la démo'}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 py-6 lg:py-12 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-sm font-medium text-[#B89347] dark:text-[#D8B66C] tracking-wide mb-4">
              {t.tagline}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] tracking-tight text-[#101D2C] dark:text-[#F4F2EC]">
              {t.welcome.heroTitle}
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#56606B] dark:text-[#B6BCC5] leading-relaxed max-w-xl">
              {t.welcome.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={onSignInGoogle}
                disabled={authLoading}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-semibold hover:opacity-92 transition-opacity min-h-[50px] whitespace-nowrap"
              >
                <span>{authLoading ? (language === 'en' ? 'Connecting...' : 'Connexion...') : t.welcome.signInGoogle}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-2xl border border-[#101D2C]/20 dark:border-white/20 text-[#101D2C] dark:text-[#F4F2EC] text-sm font-medium hover:bg-[#EFECE4]/70 dark:hover:bg-white/8 transition-colors min-h-[50px] whitespace-nowrap"
              >
                {t.welcome.exploreDemo}
              </button>
            </div>

            {authError && (
              <p role="alert" className="mt-4 text-sm text-[#A63D40] dark:text-[#F09A9C] bg-[#A63D40]/10 rounded-xl px-4 py-2.5 max-w-md">
                {authError}
              </p>
            )}

            <p className="mt-5 flex items-center gap-2 text-xs text-[#8C929B]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{t.welcome.privacyNote}</span>
            </p>
          </div>

          <div className="lg:col-span-6 relative rounded-3xl overflow-hidden bg-[#EFECE4] dark:bg-[#132234] min-h-[280px] sm:min-h-[380px] shadow-sm">
            <img
              src={DEMO_HERO_IMAGE}
              alt="Carnet de souvenirs et sablier en laiton doré"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101D2C]/92 via-[#101D2C]/45 via-40% to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-[#F8F7F3]">
              <p className="text-xs font-medium text-[#E5C67E] mb-1.5">
                {language === 'en' ? 'Do not miss' : 'À ne surtout pas oublier'}
              </p>
              <p className="font-display text-2xl sm:text-3xl font-medium leading-snug">
                {language === 'en'
                  ? 'In 5 days, it is Mom’s birthday.'
                  : "Dans 5 jours, c'est l'anniversaire de Maman."}
              </p>
            </div>
          </div>
        </div>

        {/* Calm editorial highlights strip */}
        <section className="mt-14 pt-8 border-t border-[#101D2C]/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="flex flex-col gap-2">
            <Clock className="w-5 h-5 text-[#B89347] dark:text-[#D8B66C]" />
            <h2 className="font-display text-lg font-semibold">
              {language === 'en' ? 'Live smart countdowns' : 'Comptes à rebours précis'}
            </h2>
            <p className="text-sm text-[#5F6873] dark:text-[#A9B2BE] leading-relaxed">
              {language === 'en'
                ? 'Handles leap years, year rollover, and anticipation reminders up to 30 days ahead.'
                : 'Gestion des années bissextiles, du passage au nouvel an et rappels dès J-30.'}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Sparkles className="w-5 h-5 text-[#B89347] dark:text-[#D8B66C]" />
            <h2 className="font-display text-lg font-semibold">
              {language === 'en' ? 'My inspiration studio' : 'Mon inspiration IA'}
            </h2>
            <p className="text-sm text-[#5F6873] dark:text-[#A9B2BE] leading-relaxed">
              {language === 'en'
                ? 'Tailored wishes in French or English — spiritual, tender, motivating, or concise for WhatsApp.'
                : 'Bénédictions, mots tendres, motivation ou messages courts prêts à relire et partager.'}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <CalendarHeart className="w-5 h-5 text-[#B89347] dark:text-[#D8B66C]" />
            <h2 className="font-display text-lg font-semibold">
              {language === 'en' ? 'Memories & care notes' : 'Nos souvenirs & attentions'}
            </h2>
            <p className="text-sm text-[#5F6873] dark:text-[#A9B2BE] leading-relaxed">
              {language === 'en'
                ? 'Archive weddings, graduations, first meetings, exams, and everyday moments that matter.'
                : 'Conservez mariages, rencontres, diplômes et petits événements importants de vos proches.'}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
