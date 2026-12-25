import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { Language, Person, Reminder, UserProfile } from '../types';
import { formatFullDate, getDaysUntilDate, getPersonFullName } from '../utils/countdown';
import { getTranslations } from '../utils/i18n';

interface RemindersViewProps {
  reminders: Reminder[];
  people: Person[];
  profile: UserProfile;
  ownerId: string;
  now: Date;
  language: Language;
  defaultDate?: string;
  defaultPersonId?: string;
  onSaveReminder: (r: Reminder, isNew: boolean) => Promise<void> | void;
  onToggleReminder: (r: Reminder) => Promise<void> | void;
  onDeleteReminder: (id: string) => Promise<void> | void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  people,
  profile,
  ownerId,
  now,
  language,
  defaultDate,
  defaultPersonId,
  onSaveReminder,
  onToggleReminder,
  onDeleteReminder,
}) => {
  const t = getTranslations(language);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || new Date().toISOString().slice(0, 10));
  const [personId, setPersonId] = useState(defaultPersonId || '');
  const [notes, setNotes] = useState('');
  const [showCompleted, setShowCompleted] = useState(true);

  const personMap = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);

  const sorted = useMemo(() => {
    return reminders
      .filter((r) => showCompleted || !r.completed)
      .map((r) => ({ r, days: getDaysUntilDate(r.date, now) }))
      .sort((a, b) => {
        if (a.r.completed !== b.r.completed) return a.r.completed ? 1 : -1;
        return a.days - b.days;
      });
  }, [reminders, showCompleted, now]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onSaveReminder(
      {
        id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ownerId,
        title: title.trim(),
        date,
        personId,
        notes: notes.trim(),
        completed: false,
        isDemo: false,
      },
      true
    );
    setTitle('');
    setNotes('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
          {t.nav.reminders}
        </h1>
        <p className="mt-1 text-sm text-[#8C929B]">
          {language === 'en'
            ? 'Remember exams, new jobs, interviews, weddings, and small life moments for your loved ones.'
            : 'Examens, nouveau travail, mariage, entretien — notez ces attentions qui font toute la différence.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label htmlFor="rem-title" className="sr-only">Rappel</label>
            <input
              id="rem-title"
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={language === 'en' ? 'e.g. Sarah’s final exam' : 'Ex. Son examen, son entretien demain...'}
              className="w-full px-4 py-3 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <label htmlFor="rem-date" className="sr-only">Date</label>
            <input
              id="rem-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm tabular-nums"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="rem-person" className="sr-only">Personne</label>
            <select
              id="rem-person"
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
              className="w-full px-3 py-3 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
            >
              <option value="">{language === 'en' ? 'Person' : 'Proche'}</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full h-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              {t.common.add}
            </button>
          </div>
        </div>
        <input
          type="text"
          maxLength={1000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={language === 'en' ? 'Optional note...' : 'Note facultative (ex. envoyer un message d’encouragement le matin)...'}
          className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/10 dark:border-white/10 text-xs"
        />
      </form>

      <div className="flex items-center justify-between">
        <p className="text-xs text-[#8C929B] tabular-nums">
          {reminders.filter((r) => !r.completed).length} {language === 'en' ? 'active' : 'actifs'}
        </p>
        <button
          type="button"
          onClick={() => setShowCompleted((s) => !s)}
          className="text-xs font-medium text-[#B89347] dark:text-[#D8B66C] hover:underline"
        >
          {showCompleted
            ? language === 'en' ? 'Hide completed' : 'Masquer les terminés'
            : language === 'en' ? 'Show completed' : 'Afficher les terminés'}
        </button>
      </div>

      <div className="bg-white dark:bg-[#132234] rounded-3xl border border-[#101D2C]/8 dark:border-white/10 divide-y divide-[#101D2C]/6 dark:divide-white/8 overflow-hidden">
        {sorted.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#8C929B]">
            {language === 'en' ? 'No reminders yet.' : 'Aucun rappel enregistré.'}
          </div>
        ) : (
          sorted.map(({ r, days }) => {
            const linked = personMap.get(r.personId);
            return (
              <div key={r.id} className="p-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(r)}
                    aria-label={r.completed ? `Rouvrir "${r.title}"` : `Terminer "${r.title}"`}
                    className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      r.completed
                        ? 'bg-[#4F8A6B] border-[#4F8A6B] text-white'
                        : 'border-[#8C929B]/60 hover:border-[#4F8A6B]'
                    }`}
                  >
                    {r.completed && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm sm:text-base font-medium ${r.completed ? 'line-through text-[#8C929B]' : 'text-[#101D2C] dark:text-[#F4F2EC]'}`}>
                      {r.title}
                    </p>
                    <p className="text-xs text-[#8C929B] mt-0.5">
                      {formatFullDate(r.date, language, profile.dateFormat)}
                      {linked ? ` · ${getPersonFullName(linked)}` : ''}
                      {r.isDemo ? ` · ${t.common.demoTag}` : ''}
                      {!r.completed && (
                        <>
                          {' · '}
                          <span className={days <= 1 ? 'text-[#B89347] dark:text-[#D8B66C] font-medium' : ''}>
                            {days === 0
                              ? language === 'en' ? 'Today' : "Aujourd'hui"
                              : days === 1
                                ? language === 'en' ? 'Tomorrow' : 'Demain'
                                : days > 0
                                  ? language === 'en' ? `In ${days}d` : `Dans ${days} j`
                                  : language === 'en' ? `${Math.abs(days)}d ago` : `Il y a ${Math.abs(days)} j`}
                          </span>
                        </>
                      )}
                    </p>
                    {r.notes && <p className="mt-1.5 text-xs text-[#5F6873] dark:text-[#B4BAC3]">{r.notes}</p>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteReminder(r.id)}
                  aria-label={`Supprimer "${r.title}"`}
                  className="p-2 text-[#8C929B] hover:text-[#A63D40] transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
