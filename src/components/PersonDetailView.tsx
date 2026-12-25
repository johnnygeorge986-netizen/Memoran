import React from 'react';
import {
  ArrowLeft,
  CalendarHeart,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  MessageSquareHeart,
  Pencil,
  Phone,
  Send,
  Trash2,
} from 'lucide-react';
import {
  COMM_LABELS,
  GROUP_LABELS_EN,
  GROUP_LABELS_FR,
  type Celebration,
  type Language,
  type Memory,
  type Person,
  type Reminder,
  type UserProfile,
} from '../types';
import {
  calculateCountdown,
  formatBirthdayDate,
  formatFullDate,
  getPersonFullName,
  sanitizePhoneForWhatsApp,
} from '../utils/countdown';
import { getTranslations } from '../utils/i18n';
import { Avatar } from './Avatar';

interface PersonDetailViewProps {
  person: Person;
  profile: UserProfile;
  memories: Memory[];
  reminders: Reminder[];
  celebrations: Celebration[];
  now: Date;
  language: Language;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onPrepareMessage: () => void;
  onOpenCardStudio: () => void;
  onAddMemoryForPerson: () => void;
  onAddReminderForPerson: () => void;
  onLogCelebration: () => void;
}

export const PersonDetailView: React.FC<PersonDetailViewProps> = ({
  person,
  profile,
  memories,
  reminders,
  celebrations,
  now,
  language,
  onBack,
  onEdit,
  onDelete,
  onPrepareMessage,
  onOpenCardStudio,
  onAddMemoryForPerson,
  onAddReminderForPerson,
  onLogCelebration,
}) => {
  const t = getTranslations(language);
  const groupLabels = language === 'en' ? GROUP_LABELS_EN : GROUP_LABELS_FR;
  const countdown = calculateCountdown(person.birthMonth, person.birthDay, person.birthYear, now);
  const fullName = getPersonFullName(person);

  const personMemories = memories.filter((m) => m.personId === person.id);
  const personReminders = reminders.filter((r) => r.personId === person.id);
  const personCelebrations = celebrations
    .filter((c) => c.personId === person.id)
    .sort((a, b) => b.year - a.year);

  const waDigits = sanitizePhoneForWhatsApp(person.phone);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6873] dark:text-[#B4BAC3] hover:text-[#101D2C] dark:hover:text-[#F4F2EC] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.common.back}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-xs font-medium hover:border-[#D8B66C]/60 transition-colors min-h-[40px]"
          >
            <Pencil className="w-3.5 h-3.5" />
            {t.common.edit}
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Supprimer ${fullName}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-xs font-medium text-[#A63D40] hover:bg-[#A63D40]/10 transition-colors min-h-[40px]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t.common.delete}
          </button>
        </div>
      </div>

      {/* Hero Profile Header */}
      <section className="rounded-3xl bg-[#101D2C] text-[#F8F7F3] border border-transparent dark:border-[#D8B66C]/20 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <Avatar
            firstName={person.firstName}
            lastName={person.lastName}
            photoUrl={person.photoUrl}
            group={person.group}
            size="xl"
            className="ring-2 ring-[#D8B66C]/60"
          />
          <div>
            <p className="text-xs text-[#D8B66C] mb-1">
              {person.relation || groupLabels[person.group]}
              {' · '}
              {groupLabels[person.group]}
              {person.isDemo ? ` · ${t.common.demoTag}` : ''}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold">{fullName}</h1>
            <p className="mt-2 text-sm text-[#B7C1CD]">
              {formatBirthdayDate(person.birthMonth, person.birthDay, person.birthYear, profile.dateFormat, language)}
              {countdown.ageTurning !== null ? ` · ${countdown.ageTurning} ${t.people.turningAge}` : ''}
              {' · '}
              {COMM_LABELS[person.commPreference]}
            </p>
            <p className="mt-1.5 text-sm text-[#F3E9D2]">
              {language === 'en' ? countdown.statusMessageEn : countdown.statusMessageFr}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
          {!countdown.isToday && (
            <div className="grid grid-cols-4 gap-2.5 text-center">
              {([
                [countdown.daysRemaining, 'J'],
                [countdown.hoursRemaining, 'H'],
                [countdown.minutesRemaining, 'M'],
                [countdown.secondsRemaining, 'S'],
              ] as const).map(([v, u]) => (
                <div key={u} className="min-w-[50px] py-2 px-2 rounded-xl bg-white/8 border border-white/10">
                  <div className="font-display text-2xl font-semibold tabular-nums leading-none">
                    {String(v).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] text-[#B7C1CD] mt-1">{u}</div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onPrepareMessage}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D8B66C] text-[#101D2C] text-sm font-semibold hover:opacity-90 transition-opacity min-h-[44px]"
            >
              <MessageSquareHeart className="w-4 h-4" />
              {t.dashboard.prepareMessage}
            </button>
            <button
              type="button"
              onClick={onOpenCardStudio}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 text-sm font-medium hover:bg-white/10 transition-colors min-h-[44px]"
            >
              <ImageIcon className="w-4 h-4" />
              {language === 'en' ? 'Birthday card' : 'Carte'}
            </button>
          </div>
        </div>
      </section>

      {/* Direct Communication Bar */}
      {(person.phone || person.email) && (
        <section className="flex flex-wrap gap-3">
          {waDigits && (
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F8A6B] text-white text-sm font-medium hover:opacity-92 transition-opacity"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          )}
          {person.phone && (
            <>
              <a
                href={`sms:${person.phone}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm font-medium hover:border-[#D8B66C]/60"
              >
                <Send className="w-4 h-4" />
                SMS
              </a>
              <a
                href={`tel:${person.phone}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm font-medium hover:border-[#D8B66C]/60 tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {person.phone}
              </a>
            </>
          )}
          {person.email && (
            <a
              href={`mailto:${person.email}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm font-medium hover:border-[#D8B66C]/60"
            >
              <Mail className="w-4 h-4" />
              {person.email}
            </a>
          )}
        </section>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-6">
          {/* Personal notes */}
          <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6">
            <h2 className="font-display text-xl font-semibold mb-3">
              {language === 'en' ? 'Personal notes' : 'Notes personnelles'}
            </h2>
            <p className="text-sm text-[#5F6873] dark:text-[#B6BCC5] leading-relaxed whitespace-pre-wrap">
              {person.notes || (language === 'en' ? 'No notes recorded yet.' : 'Aucune note enregistrée pour le moment.')}
            </p>
            <div className="mt-5 pt-4 border-t border-[#101D2C]/6 dark:border-white/8 text-xs text-[#8C929B]">
              {language === 'en' ? 'Active reminders: ' : 'Rappels actifs : '}
              {[
                person.reminders.d30 ? 'J-30' : '',
                person.reminders.d7 ? 'J-7' : '',
                person.reminders.d3 ? 'J-3' : '',
                person.reminders.d1 ? 'J-1' : '',
                person.reminders.d0 ? 'Jour J' : '',
              ]
                .filter(Boolean)
                .join(' · ') || (language === 'en' ? 'None' : 'Aucun')}
            </div>
          </section>

          {/* Linked Reminders */}
          <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-xl font-semibold">{t.nav.reminders}</h2>
              <button
                type="button"
                onClick={onAddReminderForPerson}
                className="text-xs font-medium text-[#B89347] dark:text-[#D8B66C] hover:underline"
              >
                + {t.common.add}
              </button>
            </div>
            {personReminders.length === 0 ? (
              <p className="text-sm text-[#8C929B]">
                {language === 'en' ? 'No reminders linked to this person.' : 'Aucun rappel lié à cette personne.'}
              </p>
            ) : (
              <ul className="divide-y divide-[#101D2C]/6 dark:divide-white/8">
                {personReminders.map((r) => (
                  <li key={r.id} className="py-3">
                    <p className={`text-sm font-medium ${r.completed ? 'line-through text-[#8C929B]' : ''}`}>{r.title}</p>
                    <p className="text-xs text-[#8C929B] mt-0.5">{formatFullDate(r.date, language, profile.dateFormat)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="lg:col-span-6 space-y-6">
          {/* Mémoire des années (Celebrations Archive) */}
          <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-xl font-semibold">
                {language === 'en' ? 'Memory of past years' : 'Mémoire des années'}
              </h2>
              <button
                type="button"
                onClick={onLogCelebration}
                className="text-xs font-medium text-[#4F8A6B] hover:underline"
              >
                + {language === 'en' ? 'Mark celebrated' : 'Marquer célébré'}
              </button>
            </div>
            {personCelebrations.length === 0 ? (
              <p className="text-sm text-[#8C929B]">
                {language === 'en'
                  ? 'Keep past wishes here so you never repeat yourself.'
                  : 'Conservez vos anciens messages ici pour éviter les répétitions.'}
              </p>
            ) : (
              <ul className="space-y-4">
                {personCelebrations.map((c) => (
                  <li key={c.id} className="pb-4 border-b last:border-b-0 border-[#101D2C]/6 dark:border-white/8">
                    <p className="text-xs text-[#8C929B]">
                      {c.year} · {c.category || 'Anniversaire'} · {c.sentVia}
                    </p>
                    <p className="mt-1.5 text-sm italic text-[#101D2C] dark:text-[#EAE7E0] leading-relaxed">
                      « {c.message} »
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Linked Memories */}
          <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                <CalendarHeart className="w-4 h-4 text-[#B89347] dark:text-[#D8B66C]" />
                {t.nav.memories}
              </h2>
              <button
                type="button"
                onClick={onAddMemoryForPerson}
                className="text-xs font-medium text-[#B89347] dark:text-[#D8B66C] hover:underline"
              >
                + {t.common.add}
              </button>
            </div>
            {personMemories.length === 0 ? (
              <p className="text-sm text-[#8C929B]">
                {language === 'en' ? 'No shared memories recorded yet.' : 'Aucun souvenir partagé enregistré.'}
              </p>
            ) : (
              <ul className="space-y-3">
                {personMemories.map((m) => (
                  <li key={m.id} className="py-2">
                    <p className="text-sm font-medium">{m.title}</p>
                    <p className="text-xs text-[#8C929B]">
                      {formatFullDate(m.date, language, profile.dateFormat)} · {m.category}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
