import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import type { Language, Memory, Person, Reminder } from '../types';
import { getMonthNames, getPersonFullName, resolveBirthdayInYear } from '../utils/countdown';
import { getTranslations } from '../utils/i18n';

interface CalendarEvent {
  id: string;
  type: 'birthday' | 'memory' | 'reminder';
  title: string;
  day: number;
  month: number; // 1-12
  year: number;
  personId?: string;
}

interface CalendarViewProps {
  people: Person[];
  memories: Memory[];
  reminders: Reminder[];
  now: Date;
  language: Language;
  onOpenPerson: (id: string) => void;
  onAddPersonOnDate: (month: number, day: number) => void;
  onAddMemoryOnDate: (isoDate: string) => void;
  onAddReminderOnDate: (isoDate: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  people,
  memories,
  reminders,
  now,
  language,
  onOpenPerson,
  onAddPersonOnDate,
  onAddMemoryOnDate,
  onAddReminderOnDate,
}) => {
  const t = getTranslations(language);
  const months = getMonthNames(language);

  const [mode, setMode] = useState<'month' | 'year'>('month');
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0..11
  const [filterType, setFilterType] = useState<'all' | 'birthday' | 'memory' | 'reminder'>('all');
  const [search, setSearch] = useState('');
  const [selectedDay, setSelectedDay] = useState<number>(now.getDate());

  const weekdays = language === 'en'
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const allEventsForYear = useMemo<CalendarEvent[]>(() => {
    const list: CalendarEvent[] = [];
    const q = search.trim().toLowerCase();

    for (const p of people) {
      const resolved = resolveBirthdayInYear(p.birthMonth, p.birthDay, viewYear);
      const title = getPersonFullName(p);
      if (q && !title.toLowerCase().includes(q) && !(p.relation || '').toLowerCase().includes(q)) continue;
      if (filterType === 'all' || filterType === 'birthday') {
        list.push({
          id: `b-${p.id}`,
          type: 'birthday',
          title,
          day: resolved.getDate(),
          month: resolved.getMonth() + 1,
          year: viewYear,
          personId: p.id,
        });
      }
    }

    if (filterType === 'all' || filterType === 'memory') {
      for (const m of memories) {
        const [y, mo, d] = m.date.split('-').map(Number);
        if (!mo || !d) continue;
        if (q && !m.title.toLowerCase().includes(q) && !m.category.toLowerCase().includes(q)) continue;
        list.push({
          id: `m-${m.id}`,
          type: 'memory',
          title: m.title,
          day: d,
          month: mo,
          year: y,
          personId: m.personId || undefined,
        });
      }
    }

    if (filterType === 'all' || filterType === 'reminder') {
      for (const r of reminders) {
        const [y, mo, d] = r.date.split('-').map(Number);
        if (y !== viewYear || !mo || !d) continue;
        if (q && !r.title.toLowerCase().includes(q)) continue;
        list.push({
          id: `r-${r.id}`,
          type: 'reminder',
          title: r.title,
          day: d,
          month: mo,
          year: y,
          personId: r.personId || undefined,
        });
      }
    }

    return list;
  }, [people, memories, reminders, viewYear, filterType, search]);

  const monthEvents = useMemo(
    () => allEventsForYear.filter((e) => e.month === viewMonth + 1),
    [allEventsForYear, viewMonth]
  );

  const selectedDayEvents = useMemo(
    () => monthEvents.filter((e) => e.day === selectedDay),
    [monthEvents, selectedDay]
  );

  const selectedIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
  const leadingEmpty = (firstDayOfMonth + 6) % 7; // Monday start
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(1);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
            {t.nav.calendar}
          </h1>
          <p className="mt-1 text-sm text-[#8C929B]">
            {language === 'en'
              ? 'Birthdays, cherished memories, and upcoming reminders.'
              : 'Anniversaires, souvenirs marquants et événements à ne pas oublier.'}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFECE4] dark:bg-white/8 self-start">
          {([
            ['month', language === 'en' ? 'Month' : 'Mois'],
            ['year', language === 'en' ? 'Year' : 'Année'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                mode === key
                  ? 'bg-white dark:bg-[#132234] text-[#101D2C] dark:text-[#F4F2EC] shadow-xs'
                  : 'text-[#5F6873] dark:text-[#A9B2BE]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters & search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {([
            ['all', language === 'en' ? 'All' : 'Tout'],
            ['birthday', language === 'en' ? 'Birthdays' : 'Anniversaires'],
            ['memory', language === 'en' ? 'Memories' : 'Souvenirs'],
            ['reminder', language === 'en' ? 'Reminders' : 'Rappels'],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilterType(k)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filterType === k
                  ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
                  : 'bg-white dark:bg-[#132234] text-[#5F6873] dark:text-[#B4BAC3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-[#8C929B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'en' ? 'Filter events...' : 'Rechercher une personne...'}
            aria-label={t.common.search}
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm"
          />
        </div>
      </div>

      {mode === 'month' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-6">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label={language === 'en' ? 'Previous month' : 'Mois précédent'}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EFECE4] dark:hover:bg-white/10 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="font-display text-2xl font-semibold tabular-nums">
                {months[viewMonth]} {viewYear}
              </h2>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label={language === 'en' ? 'Next month' : 'Mois suivant'}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EFECE4] dark:hover:bg-white/10 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2 text-center">
              {weekdays.map((wd) => (
                <div key={wd} className="text-xs font-medium text-[#8C929B] py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: leadingEmpty }).map((_, i) => (
                <div key={`empty-${i}`} className="h-14 sm:h-16" />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const dayEvts = monthEvents.filter((e) => e.day === day);
                const isToday =
                  day === now.getDate() && viewMonth === now.getMonth() && viewYear === now.getFullYear();
                const isSelected = day === selectedDay;

                const hasBirthday = dayEvts.some((e) => e.type === 'birthday');
                const hasMemory = dayEvts.some((e) => e.type === 'memory');
                const hasReminder = dayEvts.some((e) => e.type === 'reminder');

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`h-14 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors border ${
                      isSelected
                        ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] border-transparent'
                        : isToday
                          ? 'bg-[#F3E9D2]/70 dark:bg-[#D8B66C]/15 border-[#D8B66C]/60 text-[#101D2C] dark:text-[#F4F2EC]'
                          : 'border-transparent hover:bg-[#F8F7F3] dark:hover:bg-white/5 text-[#101D2C] dark:text-[#F4F2EC]'
                    }`}
                  >
                    <span className="text-sm font-medium tabular-nums">{day}</span>
                    {dayEvts.length > 0 && (
                      <span className="flex items-center gap-1" aria-hidden="true">
                        {hasBirthday && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#D8B66C] dark:bg-[#101D2C]' : 'bg-[#D8B66C]'}`} />}
                        {hasMemory && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#F8F7F3] dark:bg-[#101D2C]' : 'bg-[#4F8A6B]'}`} />}
                        {hasReminder && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#B7C1CD] dark:bg-[#101D2C]' : 'bg-[#101D2C] dark:bg-[#B7C1CD]'}`} />}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-[#101D2C]/6 dark:border-white/8 flex flex-wrap gap-5 text-xs text-[#8C929B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D8B66C]" />
                {language === 'en' ? 'Birthday' : 'Anniversaire'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#4F8A6B]" />
                {language === 'en' ? 'Memory' : 'Souvenir'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#101D2C] dark:bg-[#B7C1CD]" />
                {language === 'en' ? 'Reminder' : 'Rappel'}
              </span>
            </div>
          </section>

          {/* Selected day agenda */}
          <section className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 flex flex-col">
            <h3 className="font-display text-xl font-semibold tabular-nums">
              {selectedDay}{' '}
              {language === 'fr' ? months[viewMonth].toLowerCase() : months[viewMonth]}{' '}
              {viewYear}
            </h3>

            <div className="mt-4 flex-1 space-y-3">
              {selectedDayEvents.length === 0 ? (
                <p className="text-sm text-[#8C929B]">
                  {language === 'en'
                    ? 'Nothing scheduled on this date.'
                    : 'Aucun événement enregistré pour ce jour.'}
                </p>
              ) : (
                selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/6 dark:border-white/8"
                  >
                    <p className="text-xs text-[#8C929B]">
                      {ev.type === 'birthday'
                        ? language === 'en' ? 'Birthday' : 'Anniversaire'
                        : ev.type === 'memory'
                          ? language === 'en' ? 'Memory' : 'Souvenir'
                          : language === 'en' ? 'Reminder' : 'Rappel'}
                    </p>
                    {ev.type === 'birthday' && ev.personId ? (
                      <button
                        type="button"
                        onClick={() => onOpenPerson(ev.personId!)}
                        className="mt-0.5 text-sm font-semibold text-[#101D2C] dark:text-[#F4F2EC] hover:text-[#B89347] dark:hover:text-[#D8B66C] text-left"
                      >
                        {ev.title}
                      </button>
                    ) : (
                      <p className="mt-0.5 text-sm font-semibold">{ev.title}</p>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#101D2C]/8 dark:border-white/10 space-y-2">
              <p className="text-xs font-medium text-[#8C929B]">
                {language === 'en' ? 'Add on this date' : 'Ajouter à cette date'}
              </p>
              <button
                type="button"
                onClick={() => onAddPersonOnDate(viewMonth + 1, selectedDay)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-xs font-medium min-h-[42px]"
              >
                <Plus className="w-3.5 h-3.5" />
                {language === 'en' ? 'Birthday' : 'Un anniversaire'}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onAddMemoryOnDate(selectedIso)}
                  className="px-3 py-2 rounded-xl bg-[#EFECE4] dark:bg-white/8 text-xs font-medium hover:opacity-90"
                >
                  {language === 'en' ? 'Memory' : 'Souvenir'}
                </button>
                <button
                  type="button"
                  onClick={() => onAddReminderOnDate(selectedIso)}
                  className="px-3 py-2 rounded-xl bg-[#EFECE4] dark:bg-white/8 text-xs font-medium hover:opacity-90"
                >
                  {language === 'en' ? 'Reminder' : 'Rappel'}
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* Annual View */
        <section className="space-y-4">
          <div className="flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => setViewYear((y) => y - 1)}
              aria-label={language === 'en' ? 'Previous year' : 'Année précédente'}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EFECE4] dark:hover:bg-white/10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display text-3xl font-semibold tabular-nums">{viewYear}</h2>
            <button
              type="button"
              onClick={() => setViewYear((y) => y + 1)}
              aria-label={language === 'en' ? 'Next year' : 'Année suivante'}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EFECE4] dark:hover:bg-white/10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {months.map((mName, idx) => {
              const evts = allEventsForYear
                .filter((e) => e.month === idx + 1)
                .sort((a, b) => a.day - b.day);
              return (
                <button
                  key={mName}
                  type="button"
                  onClick={() => {
                    setViewMonth(idx);
                    setSelectedDay(evts[0]?.day || 1);
                    setMode('month');
                  }}
                  className="text-left rounded-2xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-4 hover:border-[#D8B66C]/60 transition-colors flex flex-col gap-2.5 min-h-[132px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-semibold">{mName}</span>
                    <span className="text-xs tabular-nums text-[#8C929B]">{evts.length}</span>
                  </div>
                  {evts.length === 0 ? (
                    <span className="text-xs text-[#8C929B]">—</span>
                  ) : (
                    <ul className="space-y-1">
                      {evts.slice(0, 3).map((e) => (
                        <li key={e.id} className="text-xs text-[#5F6873] dark:text-[#B4BAC3] truncate tabular-nums">
                          <span className="font-semibold text-[#B89347] dark:text-[#D8B66C] mr-1.5">
                            {String(e.day).padStart(2, '0')}
                          </span>
                          {e.title}
                        </li>
                      ))}
                      {evts.length > 3 && (
                        <li className="text-[11px] text-[#8C929B]">+{evts.length - 3} autres</li>
                      )}
                    </ul>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
