import React, { useMemo, useState } from 'react';
import { MessageSquareHeart, Plus, Search, Trash2 } from 'lucide-react';
import {
  GROUP_LABELS_EN,
  GROUP_LABELS_FR,
  type GroupType,
  type Language,
  type Person,
  type UserProfile,
} from '../types';
import { calculateCountdown, formatBirthdayDate, getPersonFullName } from '../utils/countdown';
import { getTranslations } from '../utils/i18n';
import { Avatar } from './Avatar';

interface PeopleViewProps {
  people: Person[];
  profile: UserProfile;
  now: Date;
  language: Language;
  hasDemoData: boolean;
  onAddPerson: () => void;
  onOpenPerson: (personId: string) => void;
  onPrepareMessage: (personId: string) => void;
  onRequestRemoveDemo: () => void;
}

export const PeopleView: React.FC<PeopleViewProps> = ({
  people,
  profile,
  now,
  language,
  hasDemoData,
  onAddPerson,
  onOpenPerson,
  onPrepareMessage,
  onRequestRemoveDemo,
}) => {
  const t = getTranslations(language);
  const groupLabels = language === 'en' ? GROUP_LABELS_EN : GROUP_LABELS_FR;

  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | GroupType>('all');
  const [sortBy, setSortBy] = useState<'next' | 'name' | 'group'>('next');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people
      .map((person) => ({
        person,
        countdown: calculateCountdown(person.birthMonth, person.birthDay, person.birthYear, now),
      }))
      .filter(({ person }) => {
        if (groupFilter !== 'all' && person.group !== groupFilter) return false;
        if (!q) return true;
        const hay = `${person.firstName} ${person.lastName} ${person.relation} ${person.notes} ${person.group}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return getPersonFullName(a.person).localeCompare(getPersonFullName(b.person), language);
        }
        if (sortBy === 'group') {
          return a.person.group.localeCompare(b.person.group) || a.countdown.daysRemaining - b.countdown.daysRemaining;
        }
        return a.countdown.daysRemaining - b.countdown.daysRemaining;
      });
  }, [people, query, groupFilter, sortBy, now, language]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
            {t.people.title}
          </h1>
          <p className="mt-1 text-sm text-[#8C929B]">
            {t.people.subtitle} · {people.length}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {hasDemoData && (
            <button
              type="button"
              onClick={onRequestRemoveDemo}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101D2C]/15 dark:border-white/15 text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] hover:text-[#A63D40] transition-colors min-h-[44px] whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.dashboard.removeDemo}
            </button>
          )}
          <button
            type="button"
            onClick={onAddPerson}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium hover:opacity-92 transition-opacity min-h-[44px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {t.people.addPerson}
          </button>
        </div>
      </div>

      {/* Search & sort */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C929B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.people.searchPlaceholder}
            aria-label={t.common.search}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm"
          />
        </div>
        <select
          aria-label={language === 'en' ? 'Sort people' : 'Trier les personnes'}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'next' | 'name' | 'group')}
          className="px-4 py-3 rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm shrink-0"
        >
          <option value="next">{t.people.sortNext}</option>
          <option value="name">{t.people.sortName}</option>
          <option value="group">{t.people.sortGroup}</option>
        </select>
      </div>

      {/* Group filter tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['all', 'famille', 'amis', 'amour', 'collegues', 'connaissances', 'autres'] as const).map((key) => {
          const active = groupFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setGroupFilter(key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
                  : 'bg-white dark:bg-[#132234] text-[#5F6873] dark:text-[#B4BAC3] hover:text-[#101D2C] dark:hover:text-[#F4F2EC]'
              }`}
            >
              {key === 'all' ? t.people.allGroups : groupLabels[key]}
            </button>
          );
        })}
      </div>

      {/* People grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-12 text-center">
          <p className="font-display text-xl font-medium">{t.people.emptyTitle}</p>
          <p className="mt-1.5 text-sm text-[#8C929B]">{t.people.emptyHint}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(({ person, countdown }) => (
            <article
              key={person.id}
              className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-5 flex flex-col gap-4 hover:border-[#D8B66C]/60 transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenPerson(person.id)}
                className="flex items-center gap-4 text-left w-full"
              >
                <Avatar
                  firstName={person.firstName}
                  lastName={person.lastName}
                  photoUrl={person.photoUrl}
                  group={person.group}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-semibold text-[#101D2C] dark:text-[#F4F2EC] truncate">
                    {getPersonFullName(person)}
                  </h2>
                  <p className="text-xs text-[#8C929B] truncate mt-0.5">
                    {person.relation || groupLabels[person.group]}
                    {' · '}
                    {groupLabels[person.group]}
                    {person.isDemo ? ` · ${t.common.demoTag}` : ''}
                  </p>
                  <p className="text-xs text-[#5F6873] dark:text-[#C5CCD4] mt-1.5">
                    {formatBirthdayDate(person.birthMonth, person.birthDay, person.birthYear, profile.dateFormat, language)}
                  </p>
                </div>
              </button>

              <div className="pt-3 border-t border-[#101D2C]/6 dark:border-white/8 flex items-center justify-between gap-2 mt-auto">
                <div>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      countdown.isToday
                        ? 'text-[#4F8A6B]'
                        : countdown.daysRemaining <= 7
                          ? 'text-[#B89347] dark:text-[#D8B66C]'
                          : 'text-[#101D2C] dark:text-[#F4F2EC]'
                    }`}
                  >
                    {countdown.isToday
                      ? language === 'en' ? 'Today!' : "Aujourd'hui !"
                      : language === 'en'
                        ? `In ${countdown.daysRemaining}d`
                        : `Dans ${countdown.daysRemaining} j`}
                  </span>
                  {countdown.ageTurning !== null && (
                    <span className="text-xs text-[#8C929B] ml-2">
                      · {countdown.ageTurning} {t.people.turningAge}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onPrepareMessage(person.id)}
                  aria-label={`Préparer un message pour ${person.firstName}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFECE4]/80 dark:bg-white/8 hover:bg-[#D8B66C]/30 text-xs font-medium text-[#101D2C] dark:text-[#F4F2EC] transition-colors whitespace-nowrap"
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Wish' : 'Souhait'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
