import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarPlus,
  Download,
  Lock,
  LogOut,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  Celebration,
  DateFormat,
  Language,
  Memory,
  Person,
  Reminder,
  UserProfile,
} from '../types';
import { hashPinSimple } from '../utils/countdown';
import { exportBackupJson, exportCalendarIcs, exportPeopleCsv } from '../utils/exportUtils';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileSettingsViewProps {
  profile: UserProfile;
  userEmail?: string | null;
  isDemoSession: boolean;
  people: Person[];
  memories: Memory[];
  reminders: Reminder[];
  celebrations: Celebration[];
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void> | void;
  onImportBackup: (data: {
    people?: Person[];
    memories?: Memory[];
    reminders?: Reminder[];
    celebrations?: Celebration[];
  }) => Promise<void> | void;
  onRequestDeleteAll: () => void;
  onRequestRemoveDemo: () => void;
  onSignOut: () => void;
  onSignInGoogle: () => void;
  onNavigateStats: () => void;
  onNavigateMemories: () => void;
  onNavigateReminders: () => void;
  onPinEnabled?: () => void;
  onLockNow?: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  profile,
  userEmail,
  isDemoSession,
  people,
  memories,
  reminders,
  celebrations,
  onUpdateProfile,
  onImportBackup,
  onRequestDeleteAll,
  onRequestRemoveDemo,
  onSignOut,
  onSignInGoogle,
  onNavigateStats,
  onNavigateMemories,
  onNavigateReminders,
  onPinEnabled,
  onLockNow,
}) => {
  const lang = profile.language;
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [pinInput, setPinInput] = useState('');
  const [toast, setToast] = useState<{ msg: string; kind: 'success' | 'error' } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameDraft(profile.displayName);
  }, [profile.displayName]);

  const showToast = (msg: string, kind: 'success' | 'error' = 'success') => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaveName = async () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      showToast(lang === 'en' ? 'Please enter a valid name.' : 'Veuillez saisir un prénom valide.', 'error');
      return;
    }
    try {
      await onUpdateProfile({ displayName: trimmed });
      showToast(lang === 'en' ? 'Profile updated.' : 'Profil mis à jour.');
    } catch {
      showToast(lang === 'en' ? 'Could not update profile.' : 'Impossible de mettre à jour le profil.', 'error');
    }
  };

  const handleRequestBrowserNotifications = async () => {
    if (!('Notification' in window)) {
      showToast(
        lang === 'en' ? 'Notifications are not supported in this browser.' : 'Notifications non supportées par ce navigateur.',
        'error'
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        new Notification('memorAn', {
          body:
            lang === 'en'
              ? 'Your birthday reminders are ready.'
              : 'Vos rappels d’anniversaire memorAn sont activés.',
        });
        showToast(lang === 'en' ? 'Notification sent!' : 'Notification de test envoyée.');
      } else {
        showToast(
          lang === 'en' ? 'Notification permission denied.' : 'Autorisation de notification refusée.',
          'error'
        );
      }
    } catch {
      showToast(
        lang === 'en' ? 'Unable to request notifications here.' : 'Impossible d’activer les alertes dans cette fenêtre.',
        'error'
      );
    }
  };

  const handleSavePin = async () => {
    if (!/^\d{4}$/.test(pinInput)) {
      showToast(
        lang === 'en' ? 'PIN must be exactly 4 digits.' : 'Le code PIN doit contenir exactement 4 chiffres.',
        'error'
      );
      return;
    }
    try {
      onPinEnabled?.();
      await onUpdateProfile({ pinHash: hashPinSimple(pinInput) });
      setPinInput('');
      showToast(lang === 'en' ? 'Privacy PIN enabled.' : 'Code PIN de confidentialité activé.');
    } catch {
      showToast(lang === 'en' ? 'Could not enable PIN.' : 'Impossible d’activer le code PIN.', 'error');
    }
  };

  const handleDisablePin = async () => {
    try {
      await onUpdateProfile({ pinHash: '' });
      showToast(lang === 'en' ? 'Privacy PIN removed.' : 'Code PIN désactivé.');
    } catch {
      showToast(lang === 'en' ? 'Could not disable PIN.' : 'Impossible de désactiver le code PIN.', 'error');
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const nextPeople = Array.isArray(parsed.people) ? parsed.people : [];
      const nextMemories = Array.isArray(parsed.memories) ? parsed.memories : [];
      const nextReminders = Array.isArray(parsed.reminders) ? parsed.reminders : [];
      const nextCelebrations = Array.isArray(parsed.celebrations) ? parsed.celebrations : [];
      if (
        nextPeople.length === 0 &&
        nextMemories.length === 0 &&
        nextReminders.length === 0 &&
        nextCelebrations.length === 0
      ) {
        showToast(
          lang === 'en' ? 'Backup file contains no records.' : 'Le fichier de sauvegarde ne contient aucune donnée.',
          'error'
        );
        e.target.value = '';
        return;
      }
      await onImportBackup({
        people: nextPeople,
        memories: nextMemories,
        reminders: nextReminders,
        celebrations: nextCelebrations,
      });
      showToast(lang === 'en' ? 'Backup restored successfully.' : 'Sauvegarde restaurée avec succès.');
    } catch {
      showToast(lang === 'en' ? 'Invalid backup file.' : 'Fichier de sauvegarde invalide.', 'error');
    }
    e.target.value = '';
  };

  const hasDemo = people.some((p) => p.isDemo) || memories.some((m) => m.isDemo) || reminders.some((r) => r.isDemo);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
            {lang === 'en' ? 'Profile & settings' : 'Profil & paramètres'}
          </h1>
          <p className="mt-1 text-sm text-[#8C929B]">
            {isDemoSession
              ? lang === 'en' ? 'Local demo session' : 'Session de démonstration locale'
              : userEmail || 'memorAn'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isDemoSession ? (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="px-4 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-xs font-medium"
            >
              {lang === 'en' ? 'Connect Google account' : 'Connecter un compte Google'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101D2C]/15 dark:border-white/15 text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Sign out' : 'Se déconnecter'}
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div
          role={toast.kind === 'error' ? 'alert' : 'status'}
          className={`px-4 py-3 rounded-2xl text-sm font-medium ${
            toast.kind === 'error'
              ? 'bg-[#A63D40]/12 text-[#8E2F32] dark:text-[#F2A6A8]'
              : 'bg-[#4F8A6B]/12 text-[#336148] dark:text-[#98D2B2]'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Quick secondary navigation for mobile */}
      <section className="grid grid-cols-3 gap-3 lg:hidden">
        <button
          type="button"
          onClick={onNavigateMemories}
          className="rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-3.5 text-center text-xs font-medium"
        >
          {lang === 'en' ? 'Memories' : 'Souvenirs'}
        </button>
        <button
          type="button"
          onClick={onNavigateReminders}
          className="rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-3.5 text-center text-xs font-medium"
        >
          {lang === 'en' ? 'Reminders' : 'Rappels'}
        </button>
        <button
          type="button"
          onClick={onNavigateStats}
          className="rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-3.5 text-center text-xs font-medium"
        >
          {lang === 'en' ? 'Stats' : 'Statistiques'}
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Identity & Appearance */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold">
            {lang === 'en' ? 'Personalization' : 'Personnalisation'}
          </h2>

          <div>
            <label htmlFor="set-name" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              {lang === 'en' ? 'Your display name' : 'Votre prénom'}
            </label>
            <div className="flex gap-2">
              <input
                id="set-name"
                type="text"
                maxLength={120}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="px-4 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-xs font-medium whitespace-nowrap"
              >
                {lang === 'en' ? 'Save' : 'Enregistrer'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-2">
                {lang === 'en' ? 'Language' : 'Langue'}
              </p>
              <div className="flex gap-1.5">
                {(['fr', 'en'] as Language[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => onUpdateProfile({ language: l })}
                    className={`flex-1 px-2.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                      profile.language === l
                        ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
                        : 'bg-[#EFECE4] dark:bg-white/8 text-[#5F6873] dark:text-[#B4BAC3]'
                    }`}
                  >
                    {l === 'fr' ? 'Français' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-2">
                {lang === 'en' ? 'Theme' : 'Thème'}
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateProfile({ theme: 'light' })}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    profile.theme === 'light'
                      ? 'bg-[#101D2C] text-[#F8F7F3]'
                      : 'bg-[#EFECE4] dark:bg-white/8 text-[#5F6873] dark:text-[#B4BAC3]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 shrink-0" />
                  {lang === 'en' ? 'Light' : 'Clair'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateProfile({ theme: 'dark' })}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    profile.theme === 'dark'
                      ? 'bg-[#D8B66C] text-[#101D2C]'
                      : 'bg-[#EFECE4] dark:bg-white/8 text-[#5F6873] dark:text-[#B4BAC3]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  {lang === 'en' ? 'Dark' : 'Sombre'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-datefmt" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {lang === 'en' ? 'Date format' : 'Format de date'}
              </label>
              <select
                id="set-datefmt"
                value={profile.dateFormat}
                onChange={(e) => onUpdateProfile({ dateFormat: e.target.value as DateFormat })}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-xs"
              >
                <option value="long">{lang === 'en' ? 'December 15, 1990' : '15 décembre 1990'}</option>
                <option value="dd/mm/yyyy">15/12/1990</option>
                <option value="yyyy-mm-dd">1990-12-15</option>
              </select>
            </div>
            <div>
              <label htmlFor="set-hour" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {lang === 'en' ? 'Reminder hour' : 'Heure des rappels'}
              </label>
              <input
                id="set-hour"
                type="time"
                value={profile.reminderHour}
                onChange={(e) => onUpdateProfile({ reminderHour: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-xs tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Notifications & Privacy PIN */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">
              {lang === 'en' ? 'Notifications' : 'Notifications & rappels'}
            </h2>
            <button
              type="button"
              onClick={handleRequestBrowserNotifications}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B89347] dark:text-[#D8B66C] hover:underline whitespace-nowrap shrink-0"
            >
              <Bell className="w-3.5 h-3.5 shrink-0" />
              {lang === 'en' ? 'Test alert' : 'Tester une alerte'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {([
              ['d30', lang === 'en' ? 'D-30' : '30 j avant'],
              ['d7', lang === 'en' ? 'D-7' : '7 j avant'],
              ['d3', lang === 'en' ? 'D-3' : '3 j avant'],
              ['d1', lang === 'en' ? 'D-1' : '1 j avant'],
              ['d0', lang === 'en' ? 'Same day' : 'Le jour même'],
            ] as const).map(([k, label]) => {
              const active = profile.notifications[k];
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onUpdateProfile({ notifications: { ...profile.notifications, [k]: !active } })
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
                      : 'bg-[#EFECE4] dark:bg-white/8 text-[#5F6873] dark:text-[#B4BAC3]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#101D2C]/8 dark:border-white/10 space-y-3">
            <h3 className="font-display text-lg font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#B89347] dark:text-[#D8B66C]" />
              {lang === 'en' ? 'Privacy mode (PIN lock)' : 'Mode confidentialité (Code PIN)'}
            </h3>
            {profile.pinHash ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#3A6D53] dark:text-[#8FD1AE]">
                  {lang === 'en' ? 'PIN lock is enabled.' : 'Protection par code PIN active.'}
                </p>
                <div className="flex items-center gap-2">
                  {onLockNow && (
                    <button
                      type="button"
                      onClick={onLockNow}
                      className="px-3.5 py-2 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-xs font-medium whitespace-nowrap"
                    >
                      {lang === 'en' ? 'Lock now' : 'Verrouiller'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDisablePin}
                    className="px-3.5 py-2 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium whitespace-nowrap"
                  >
                    {lang === 'en' ? 'Disable PIN' : 'Désactiver'}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="set-pin" className="sr-only">
                  {lang === 'en' ? '4-digit PIN code' : 'Code PIN à 4 chiffres'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="set-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
                    placeholder={lang === 'en' ? '4-digit PIN' : '4 chiffres (ex. 2580)'}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleSavePin}
                    className="px-4 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-xs font-medium whitespace-nowrap"
                  >
                    {lang === 'en' ? 'Enable' : 'Activer'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* App Installation (PWA) */}
      <PWAInstallButton language={lang} variant="card" />

      {/* Backup, Export & Data Controls */}
      <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 space-y-5">
        <h2 className="font-display text-xl font-semibold">
          {lang === 'en' ? 'Backup & export' : 'Sauvegarde & exportation'}
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => exportBackupJson({ profile, people, memories, reminders, celebrations })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium min-h-[42px]"
          >
            <Download className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Download JSON backup' : 'Sauvegarder (JSON)'}
          </button>

          <input ref={fileRef} type="file" accept="application/json" onChange={handleRestoreFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium min-h-[42px]"
          >
            <Upload className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Restore JSON' : 'Restaurer (JSON)'}
          </button>

          <button
            type="button"
            onClick={() => exportPeopleCsv(people)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium min-h-[42px]"
          >
            <Download className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Export contacts (CSV)' : 'Contacts (CSV)'}
          </button>

          <button
            type="button"
            onClick={() => exportCalendarIcs(people)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium min-h-[42px]"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Export calendar (.ics)' : 'Calendrier (.ics)'}
          </button>
        </div>

        <div className="pt-4 border-t border-[#101D2C]/8 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          {hasDemo && (
            <button
              type="button"
              onClick={onRequestRemoveDemo}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D8B66C]/50 text-xs font-medium text-[#705A25] dark:text-[#F0DCAB]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Remove demo records' : 'Supprimer les données de démonstration'}
            </button>
          )}
          <button
            type="button"
            onClick={onRequestDeleteAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-[#A63D40] dark:text-[#EE9A9D] hover:bg-[#A63D40]/10 dark:hover:bg-[#E58A8C]/15 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Delete all my data' : 'Supprimer définitivement mes données'}
          </button>
        </div>
      </section>

      {/* Transparent Free vs memorAn Premium summary */}
      <section className="rounded-3xl bg-[#101D2C] text-[#F8F7F3] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <p className="text-xs text-[#D8B66C]">memorAn</p>
            <h2 className="font-display text-2xl font-semibold">
              {lang === 'en' ? 'Free & Premium overview' : 'Gratuit & memorAn Premium'}
            </h2>
          </div>
          <p className="text-xs text-[#B7C1CD]">
            {lang === 'en'
              ? 'Essential memory & reminder tools always remain free.'
              : 'Les fonctions essentielles de mémoire et de rappel restent gratuites.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white/6 border border-white/10 p-5">
            <h3 className="font-display text-lg font-semibold">
              {lang === 'en' ? 'memorAn Free' : 'Version gratuite'}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#D6DCE3]">
              <li>· {lang === 'en' ? 'Core birthday tracking & countdowns' : 'Anniversaires et comptes à rebours intelligents'}</li>
              <li>· {lang === 'en' ? 'Classic reminders & smart calendar' : 'Rappels classiques et calendrier annuel'}</li>
              <li>· {lang === 'en' ? 'Predefined wishes & event notes' : 'Messages types et rubrique Ne pas oublier'}</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-[#D8B66C]/12 border border-[#D8B66C]/40 p-5">
            <h3 className="font-display text-lg font-semibold text-[#F3E9D2]">memorAn Premium</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#F3E9D2]/90">
              <li>· {lang === 'en' ? 'Unlimited loved ones & multi-device sync' : 'Personnes illimitées & synchronisation cloud'}</li>
              <li>· {lang === 'en' ? 'Advanced personalized wish studio' : 'Génération avancée de souhaits IA'}</li>
              <li>· {lang === 'en' ? 'HD printable birthday cards & deep stats' : 'Cartes personnalisées HD & statistiques avancées'}</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
