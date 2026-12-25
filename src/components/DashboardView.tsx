import React, { useMemo } from 'react';
import {
  ArrowRight,
  Bell,
  BookmarkCheck,
  CalendarDays,
  Check,
  HeartHandshake,
  MessageSquareHeart,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  Language,
  Memory,
  Person,
  Reminder,
  UserProfile,
} from '../types';
import {
  calculateCountdown,
  formatBirthdayDate,
  formatFullDate,
  formatTodayLabel,
  getDaysUntilDate,
  getPersonFullName,
} from '../utils/countdown';
import { getTimeGreeting, getTranslations } from '../utils/i18n';
import { Avatar } from './Avatar';

interface DashboardViewProps {
  profile: UserProfile;
  people: Person[];
  memories: Memory[];
  reminders: Reminder[];
  now: Date;
  language: Language;
  hasDemoData: boolean;
  onAddPerson: () => void;
  onOpenPerson: (personId: string) => void;
  onPrepareMessage: (personId: string) => void;
  onNavigateMemories: () => void;
  onNavigateReminders: () => void;
  onNavigateCalendar: () => void;
  onToggleReminder: (reminder: Reminder) => void;
  onRequestRemoveDemo: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  people,
  memories,
  reminders,
  now,
  language,
  hasDemoData,
  onAddPerson,
  onOpenPerson,
  onPrepareMessage,
  onNavigateMemories,
  onNavigateReminders,
  onNavigateCalendar,
  onToggleReminder,
  onRequestRemoveDemo,
}) => {
  const t = getTranslations(language);

  const enrichedPeople = useMemo(() => {
    return people
      .map((person) => ({
        person,
        countdown: calculateCountdown(person.birthMonth, person.birthDay, person.birthYear, now),
      }))
      .sort((a, b) => a.countdown.daysRemaining - b.countdown.daysRemaining);
  }, [people, now]);

  const todayBirthdays = enrichedPeople.filter((x) => x.countdown.isToday);
  const weekBirthdays = enrichedPeople.filter((x) => x.countdown.daysRemaining <= 7);
  const monthBirthdays = enrichedPeople.filter((x) => x.countdown.nextDate.getMonth() === now.getMonth());

  // Highlight hero: prefer closest upcoming (if someone is today, feature them; otherwise nearest)
  const featured = useMemo(() => {
    if (enrichedPeople.length === 0) return null;
    // If there is a birthday in 1..7 days like Maman, show today first if exists, else next closest
    return enrichedPeople[0];
  }, [enrichedPeople]);

  const secondaryUpcoming = enrichedPeople.slice(1, 6);

  const upcomingReminders = useMemo(() => {
    return reminders
      .filter((r) => !r.completed)
      .map((r) => ({ reminder: r, days: getDaysUntilDate(r.date, now) }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 4);
  }, [reminders, now]);

  const personMap = useMemo(() => {
    const m = new Map<string, Person>();
    for (const p of people) m.set(p.id, p);
    return m;
  }, [people]);

  const greeting = getTimeGreeting(language, now);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting & Morning Digest */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8C929B] mb-1">
            {formatTodayLabel(now, language)}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101D2C] dark:text-[#F4F2EC]">
            {greeting}, {profile.displayName || (language === 'en' ? 'Friend' : 'ami')}.
          </h1>
          <p className="mt-1.5 text-sm text-[#5F6873] dark:text-[#A9B2BE]">
            {todayBirthdays.length > 0
              ? language === 'en'
                ? `${todayBirthdays.length} birthday${todayBirthdays.length > 1 ? 's' : ''} to celebrate today and ${weekBirthdays.length} this week.`
                : `${todayBirthdays.length} anniversaire${todayBirthdays.length > 1 ? 's' : ''} à célébrer aujourd’hui et ${weekBirthdays.length} cette semaine.`
              : weekBirthdays.length > 0
                ? language === 'en'
                  ? `${weekBirthdays.length} upcoming birthday${weekBirthdays.length > 1 ? 's' : ''} within the next 7 days.`
                  : `${weekBirthdays.length} anniversaire${weekBirthdays.length > 1 ? 's' : ''} approche${weekBirthdays.length > 1 ? 'nt' : ''} dans les 7 prochains jours.`
                : t.tagline}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddPerson}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium hover:opacity-92 transition-opacity shrink-0 min-h-[46px] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.people.addPerson}</span>
        </button>
      </section>

      {hasDemoData && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F3E9D2]/70 dark:bg-[#D8B66C]/12 border border-[#D8B66C]/40 text-sm">
          <p className="text-[#54431D] dark:text-[#F0DCAB]">{t.dashboard.demoNotice}</p>
          <button
            type="button"
            onClick={onRequestRemoveDemo}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#54431D] dark:text-[#F0DCAB] hover:underline whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t.dashboard.removeDemo}
          </button>
        </div>
      )}

      {/* Hero Featured Countdown ("À ne surtout pas oublier") */}
      {featured ? (
        <section
          aria-label={t.dashboard.dontForgetHero}
          className="rounded-3xl bg-[#101D2C] text-[#F8F7F3] border border-transparent dark:border-[#D8B66C]/20 p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden"
        >
          {/* Subtle architectural brass hairline accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full border border-[#D8B66C]/20"
          />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
              <button
                type="button"
                onClick={() => onOpenPerson(featured.person.id)}
                className="shrink-0 self-start sm:self-center rounded-full focus-visible:ring-2 focus-visible:ring-[#D8B66C]"
              >
                <Avatar
                  firstName={featured.person.firstName}
                  lastName={featured.person.lastName}
                  photoUrl={featured.person.photoUrl}
                  group={featured.person.group}
                  size="xl"
                  className="ring-2 ring-[#D8B66C]/60"
                />
              </button>

              <div>
                <p className="text-xs font-medium text-[#D8B66C] mb-1.5">
                  {t.dashboard.dontForgetHero}
                  {featured.countdown.isAnticipationWindow && !featured.countdown.isToday
                    ? ` · ${t.dashboard.anticipationLabel}`
                    : ''}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                  {featured.countdown.isToday
                    ? language === 'en'
                      ? `Today is ${featured.person.firstName}’s birthday!`
                      : `Aujourd’hui, c’est l’anniversaire de ${featured.person.relation || featured.person.firstName} !`
                    : featured.countdown.daysRemaining === 1
                      ? language === 'en'
                        ? `Tomorrow is ${featured.person.firstName}’s birthday`
                        : `Demain, c’est l’anniversaire de ${featured.person.firstName}`
                      : language === 'en'
                        ? `In ${featured.countdown.daysRemaining} days, ${featured.person.firstName} celebrates`
                        : `Dans ${featured.countdown.daysRemaining} jours, c’est l’anniversaire de ${featured.person.firstName}`}
                </h2>
                <p className="mt-2 text-sm text-[#B7C1CD]">
                  {getPersonFullName(featured.person)}
                  {' · '}
                  <span className="whitespace-nowrap">
                    {formatBirthdayDate(
                      featured.person.birthMonth,
                      featured.person.birthDay,
                      featured.person.birthYear,
                      profile.dateFormat,
                      language
                    )}
                  </span>
                  {featured.countdown.ageTurning !== null && (
                    <span className="whitespace-nowrap">
                      {' · '}
                      {featured.countdown.ageTurning} {t.people.turningAge}
                    </span>
                  )}
                </p>
                {!featured.countdown.isToday && (
                  <p className="mt-1 text-xs text-[#D8B66C]/90">
                    {language === 'en' ? featured.countdown.statusMessageEn : featured.countdown.statusMessageFr}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-5 shrink-0">
              {(() => {
                const timerTarget = !featured.countdown.isToday ? featured : secondaryUpcoming[0] || null;
                if (!timerTarget || timerTarget.countdown.isToday) return null;
                return (
                  <div className="flex flex-col items-start lg:items-end gap-1.5">
                    {featured.countdown.isToday && (
                      <p className="text-[11px] text-[#B7C1CD]">
                        {language === 'en'
                          ? `Next: ${timerTarget.person.firstName}`
                          : `Prochain : ${timerTarget.person.firstName}`}
                      </p>
                    )}
                    <div className="grid grid-cols-4 gap-3 sm:gap-3.5 text-center">
                      {([
                        [timerTarget.countdown.daysRemaining, language === 'en' ? 'Days' : 'Jours'],
                        [timerTarget.countdown.hoursRemaining, language === 'en' ? 'Hrs' : 'Heures'],
                        [timerTarget.countdown.minutesRemaining, language === 'en' ? 'Min' : 'Min'],
                        [timerTarget.countdown.secondsRemaining, language === 'en' ? 'Sec' : 'Sec'],
                      ] as const).map(([val, unit]) => (
                        <div key={unit} className="min-w-[54px] sm:min-w-[60px] py-2.5 px-2 rounded-2xl bg-white/8 border border-white/10">
                          <div className="font-display text-2xl font-semibold tabular-nums leading-none text-[#F8F7F3]">
                            {String(val).padStart(2, '0')}
                          </div>
                          <div className="mt-1 text-[11px] text-[#B7C1CD]">{unit}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onPrepareMessage(featured.person.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D8B66C] text-[#101D2C] text-sm font-semibold hover:opacity-92 transition-opacity min-h-[44px] whitespace-nowrap"
                >
                  <MessageSquareHeart className="w-4 h-4" />
                  <span>{t.dashboard.prepareMessage}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPerson(featured.person.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/20 text-[#F8F7F3] text-sm font-medium hover:bg-white/10 transition-colors min-h-[44px] whitespace-nowrap"
                >
                  <span>{language === 'en' ? 'View profile' : 'Voir la fiche'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-10 text-center">
          <p className="font-display text-2xl font-medium text-[#101D2C] dark:text-[#F4F2EC]">
            {t.dashboard.noUpcoming}
          </p>
          <p className="mt-2 text-sm text-[#8C929B]">{t.tagline}</p>
          <button
            type="button"
            onClick={onAddPerson}
            className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            {t.dashboard.addFirstPerson}
          </button>
        </section>
      )}

      {/* Calm 4-column metric strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.dashboard.totalPeople, value: people.length, icon: HeartHandshake },
          { label: t.dashboard.today, value: todayBirthdays.length, icon: CalendarDays },
          { label: t.dashboard.thisWeek, value: weekBirthdays.length, icon: Bell },
          { label: t.dashboard.thisMonth, value: monthBirthdays.length, icon: BookmarkCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/7 dark:border-white/8 p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between text-[#8C929B]">
                <span className="text-xs font-medium">{item.label}</span>
                <Icon className="w-4 h-4 text-[#B89347] dark:text-[#D8B66C]" />
              </div>
              <div className="font-display text-3xl font-semibold tabular-nums text-[#101D2C] dark:text-[#F4F2EC]">
                {item.value}
              </div>
            </div>
          );
        })}
      </section>

      {/* Main 2-column content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upcoming Birthdays List */}
        <section className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
              {t.dashboard.upcomingTitle}
            </h2>
            <button
              type="button"
              onClick={onNavigateCalendar}
              className="text-xs font-medium text-[#B89347] dark:text-[#D8B66C] hover:underline whitespace-nowrap"
            >
              {language === 'en' ? 'Open calendar' : 'Voir le calendrier'}
            </button>
          </div>

          <div className="bg-white dark:bg-[#132234] rounded-3xl border border-[#101D2C]/7 dark:border-white/8 divide-y divide-[#101D2C]/6 dark:divide-white/8 overflow-hidden">
            {secondaryUpcoming.length === 0 ? (
              <div className="p-6 text-sm text-[#8C929B]">
                {language === 'en'
                  ? 'Add more loved ones to see upcoming birthdays here.'
                  : 'Ajoutez d’autres proches pour suivre leurs prochaines dates ici.'}
              </div>
            ) : (
              secondaryUpcoming.map(({ person, countdown }) => (
                <div
                  key={person.id}
                  className="p-4 sm:px-5 flex items-center justify-between gap-4 hover:bg-[#F8F7F3]/70 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPerson(person.id)}
                    className="flex items-center gap-3.5 text-left min-w-0 flex-1"
                  >
                    <Avatar
                      firstName={person.firstName}
                      lastName={person.lastName}
                      photoUrl={person.photoUrl}
                      group={person.group}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-sm sm:text-base text-[#101D2C] dark:text-[#F4F2EC] truncate">
                        {getPersonFullName(person)}
                      </p>
                      <p className="text-xs text-[#8C929B] truncate">
                        {person.relation || person.group}
                        {' · '}
                        {formatBirthdayDate(person.birthMonth, person.birthDay, null, profile.dateFormat, language)}
                        {countdown.ageTurning !== null ? ` · ${countdown.ageTurning} ${t.people.turningAge}` : ''}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-sm font-semibold tabular-nums whitespace-nowrap ${
                        countdown.isToday
                          ? 'text-[#4F8A6B]'
                          : countdown.daysRemaining <= 7
                            ? 'text-[#B89347] dark:text-[#D8B66C]'
                            : 'text-[#5F6873] dark:text-[#B4BAC3]'
                      }`}
                    >
                      {countdown.isToday
                        ? language === 'en' ? 'Today' : "Aujourd'hui"
                        : `J-${countdown.daysRemaining}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onPrepareMessage(person.id)}
                      aria-label={`Préparer un message pour ${person.firstName}`}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-[#101D2C] dark:text-[#F4F2EC] bg-[#EFECE4]/70 dark:bg-white/8 hover:bg-[#D8B66C]/30 transition-colors"
                    >
                      <MessageSquareHeart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Reminders & Memories quick panel */}
        <section className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
                {t.dashboard.remindersDueTitle}
              </h2>
              <button
                type="button"
                onClick={onNavigateReminders}
                className="text-xs font-medium text-[#B89347] dark:text-[#D8B66C] hover:underline whitespace-nowrap"
              >
                {language === 'en' ? 'All reminders' : 'Tout voir'}
              </button>
            </div>

            <div className="bg-white dark:bg-[#132234] rounded-3xl border border-[#101D2C]/7 dark:border-white/8 divide-y divide-[#101D2C]/6 dark:divide-white/8">
              {upcomingReminders.length === 0 ? (
                <div className="p-6 text-sm text-[#8C929B]">
                  {language === 'en'
                    ? 'No pending life event reminders.'
                    : 'Aucun petit rappel en attente.'}
                </div>
              ) : (
                upcomingReminders.map(({ reminder, days }) => {
                  const linked = personMap.get(reminder.personId);
                  return (
                    <div key={reminder.id} className="p-4 flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleReminder(reminder)}
                        aria-label={`Marquer "${reminder.title}" comme fait`}
                        className="mt-0.5 w-6 h-6 rounded-full border border-[#8C929B]/50 flex items-center justify-center shrink-0 hover:border-[#4F8A6B] hover:bg-[#4F8A6B]/10 transition-colors"
                      >
                        {reminder.completed && <Check className="w-3.5 h-3.5 text-[#4F8A6B]" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#101D2C] dark:text-[#F4F2EC] leading-snug">
                          {reminder.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#8C929B]">
                          {formatFullDate(reminder.date, language, profile.dateFormat)}
                          {linked ? ` · ${linked.firstName}` : ''}
                          {' · '}
                          {days === 0
                            ? language === 'en' ? 'Today' : "Aujourd'hui"
                            : days === 1
                              ? language === 'en' ? 'Tomorrow' : 'Demain'
                              : days > 0
                                ? language === 'en' ? `In ${days}d` : `Dans ${days} j`
                                : language === 'en' ? `${Math.abs(days)}d ago` : `Il y a ${Math.abs(days)} j`}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onNavigateMemories}
            className="w-full text-left rounded-3xl bg-[#EFECE4]/80 dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-5 hover:border-[#D8B66C]/60 transition-colors flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-medium text-[#B89347] dark:text-[#D8B66C]">
                {t.nav.memories}
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#101D2C] dark:text-[#F4F2EC] tabular-nums">
                {memories.length}{' '}
                {language === 'en' ? 'saved milestones' : memories.length > 1 ? 'dates précieuses' : 'date précieuse'}
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-[#101D2C] dark:text-[#D8B66C] shrink-0" />
          </button>
        </section>
      </div>
    </div>
  );
};
