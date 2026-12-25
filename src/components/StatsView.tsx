import React, { useMemo } from 'react';
import {
  GROUP_LABELS_EN,
  GROUP_LABELS_FR,
  type Celebration,
  type GroupType,
  type Language,
  type Memory,
  type Person,
  type Reminder,
  type UserProfile,
} from '../types';
import { calculateCountdown, getMonthNames } from '../utils/countdown';

interface StatsViewProps {
  profile: UserProfile;
  people: Person[];
  memories: Memory[];
  reminders: Reminder[];
  celebrations: Celebration[];
  now: Date;
  language: Language;
}

export const StatsView: React.FC<StatsViewProps> = ({
  profile,
  people,
  memories,
  reminders,
  celebrations,
  now,
  language,
}) => {
  const months = getMonthNames(language);
  const groupLabels = language === 'en' ? GROUP_LABELS_EN : GROUP_LABELS_FR;

  const monthlyCounts = useMemo(() => {
    const arr = Array(12).fill(0) as number[];
    for (const p of people) {
      arr[Math.min(11, Math.max(0, p.birthMonth - 1))] += 1;
    }
    return arr;
  }, [people]);

  const maxMonthly = Math.max(1, ...monthlyCounts);

  const groupCounts = useMemo(() => {
    const map: Record<GroupType, number> = {
      famille: 0,
      amis: 0,
      collegues: 0,
      amour: 0,
      connaissances: 0,
      autres: 0,
    };
    for (const p of people) map[p.group] += 1;
    return map;
  }, [people]);

  const upcoming30 = useMemo(
    () => people.filter((p) => calculateCountdown(p.birthMonth, p.birthDay, p.birthYear, now).daysRemaining <= 30).length,
    [people, now]
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
          {language === 'en' ? 'Your year with memorAn' : 'Votre année avec memorAn'}
        </h1>
        <p className="mt-1 text-sm text-[#8C929B]">
          {now.getFullYear()} · {language === 'en' ? 'Personal relationship overview' : 'Bilan personnel de vos liens'}
        </p>
      </div>

      {/* Summary metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          [language === 'en' ? 'People saved' : 'Personnes enregistrées', people.length],
          [language === 'en' ? 'Birthdays celebrated' : 'Anniversaires célébrés', celebrations.length],
          [language === 'en' ? 'Important dates saved' : 'Souvenirs & rappels', memories.length + reminders.length],
          [language === 'en' ? 'Messages generated' : 'Messages générés', profile.messagesGeneratedCount],
        ].map(([label, val]) => (
          <div
            key={String(label)}
            className="rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-5"
          >
            <p className="text-xs text-[#8C929B]">{label}</p>
            <p className="mt-2 font-display text-3xl sm:text-4xl font-semibold tabular-nums text-[#101D2C] dark:text-[#F4F2EC]">
              {val}
            </p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Birthdays Bar Chart */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold">
              {language === 'en' ? 'Birthdays by month' : 'Répartition par mois'}
            </h2>
            <span className="text-xs text-[#8C929B] tabular-nums">
              {upcoming30} {language === 'en' ? 'within 30 days' : 'dans les 30 prochains jours'}
            </span>
          </div>

          <div className="grid grid-cols-12 gap-2 items-end h-48 pt-4">
            {monthlyCounts.map((count, idx) => {
              const pct = Math.max(count > 0 ? 12 : 4, Math.round((count / maxMonthly) * 100));
              const isCurrent = idx === now.getMonth();
              return (
                <div key={months[idx]} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] tabular-nums text-[#8C929B]">{count > 0 ? count : ''}</span>
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      isCurrent
                        ? 'bg-[#D8B66C]'
                        : count > 0
                          ? 'bg-[#101D2C] dark:bg-[#4A627D]'
                          : 'bg-[#EFECE4] dark:bg-white/8'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[10px] text-[#8C929B]">{months[idx].slice(0, 3)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Groups Breakdown */}
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold">
            {language === 'en' ? 'By circle' : 'Répartition par cercle'}
          </h2>
          {(Object.keys(groupCounts) as GroupType[]).map((g) => {
            const count = groupCounts[g];
            const pct = people.length > 0 ? Math.round((count / people.length) * 100) : 0;
            return (
              <div key={g} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#101D2C] dark:text-[#F4F2EC]">{groupLabels[g]}</span>
                  <span className="tabular-nums text-[#8C929B]">
                    {count} · {pct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#EFECE4] dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#D8B66C]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* History of celebrated birthdays */}
      <section className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6">
        <h2 className="font-display text-xl font-semibold mb-4">
          {language === 'en' ? 'Celebrations history' : 'Historique des anniversaires célébrés'}
        </h2>
        {celebrations.length === 0 ? (
          <p className="text-sm text-[#8C929B]">
            {language === 'en'
              ? 'Mark a birthday as celebrated to keep a record of your wishes.'
              : 'Enregistrez un souhait envoyé pour garder la mémoire de chaque année.'}
          </p>
        ) : (
          <ul className="divide-y divide-[#101D2C]/6 dark:divide-white/8">
            {celebrations
              .slice()
              .sort((a, b) => b.year - a.year)
              .map((c) => (
                <li key={c.id} className="py-4">
                  <p className="text-xs text-[#8C929B] tabular-nums">
                    {c.year} · {c.personName} · {c.sentVia}
                  </p>
                  <p className="mt-1 text-sm italic text-[#101D2C] dark:text-[#E9E6DF]">« {c.message} »</p>
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
};
