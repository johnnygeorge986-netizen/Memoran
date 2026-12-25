import React, { useState, useRef } from 'react';
import { X, Upload } from 'lucide-react';
import {
  COMM_LABELS,
  DEFAULT_REMINDERS,
  GROUP_LABELS_EN,
  GROUP_LABELS_FR,
  type CommPreference,
  type GenderType,
  type GroupType,
  type Language,
  type Person,
  type RemindersConfig,
} from '../types';
import { compressImageToDataUrl } from '../utils/exportUtils';
import { getMonthNames } from '../utils/countdown';
import { Avatar } from './Avatar';

interface PersonFormModalProps {
  open: boolean;
  initialPerson?: Person | null;
  defaultDate?: { month: number; day: number } | null;
  ownerId: string;
  language: Language;
  onSave: (person: Person, isNew: boolean) => Promise<void> | void;
  onClose: () => void;
}

export const PersonFormModal: React.FC<PersonFormModalProps> = ({
  open,
  initialPerson,
  defaultDate,
  ownerId,
  language,
  onSave,
  onClose,
}) => {
  const isNew = !initialPerson;
  const [firstName, setFirstName] = useState(initialPerson?.firstName || '');
  const [lastName, setLastName] = useState(initialPerson?.lastName || '');
  const [birthDay, setBirthDay] = useState(String(initialPerson?.birthDay || defaultDate?.day || 15));
  const [birthMonth, setBirthMonth] = useState(String(initialPerson?.birthMonth || defaultDate?.month || 1));
  const [birthYear, setBirthYear] = useState(initialPerson?.birthYear ? String(initialPerson.birthYear) : '');
  const [relation, setRelation] = useState(initialPerson?.relation || '');
  const [group, setGroup] = useState<GroupType>(initialPerson?.group || 'famille');
  const [gender, setGender] = useState<GenderType>(initialPerson?.gender || '');
  const [phone, setPhone] = useState(initialPerson?.phone || '');
  const [email, setEmail] = useState(initialPerson?.email || '');
  const [commPreference, setCommPreference] = useState<CommPreference>(initialPerson?.commPreference || 'whatsapp');
  const [notes, setNotes] = useState(initialPerson?.notes || '');
  const [photoUrl, setPhotoUrl] = useState(initialPerson?.photoUrl || '');
  const [reminders, setReminders] = useState<RemindersConfig>(
    initialPerson?.reminders ? { ...initialPerson.reminders } : { ...DEFAULT_REMINDERS }
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const months = getMonthNames(language);
  const groupLabels = language === 'en' ? GROUP_LABELS_EN : GROUP_LABELS_FR;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 320, 0.72);
      setPhotoUrl(compressed);
      setError('');
    } catch {
      setError(language === 'en' ? 'Unable to load this photo.' : 'Impossible de charger cette photo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedFirst = firstName.trim();
    if (!trimmedFirst) {
      setError(language === 'en' ? 'First name is required.' : 'Le prénom est requis.');
      return;
    }
    const dayNum = Number(birthDay);
    const monthNum = Number(birthMonth);
    if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
      setError(language === 'en' ? 'Select a valid month.' : 'Veuillez choisir un mois valide.');
      return;
    }
    const maxDay = monthNum === 2 ? 29 : new Date(2024, monthNum, 0).getDate();
    if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > maxDay) {
      setError(language === 'en' ? `Day must be between 1 and ${maxDay}.` : `Le jour doit être compris entre 1 et ${maxDay}.`);
      return;
    }
    let parsedYear: number | null = null;
    if (birthYear.trim()) {
      const y = Number(birthYear.trim());
      if (!Number.isInteger(y) || y < 1900 || y > new Date().getFullYear()) {
        setError(
          language === 'en'
            ? `Year must be between 1900 and ${new Date().getFullYear()}.`
            : `L'année doit être comprise entre 1900 et ${new Date().getFullYear()}.`
        );
        return;
      }
      parsedYear = y;
    }

    setSaving(true);
    setError('');
    try {
      const person: Person = {
        id: initialPerson?.id || `person-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ownerId,
        firstName: trimmedFirst,
        lastName: lastName.trim(),
        birthDay: dayNum,
        birthMonth: monthNum,
        birthYear: parsedYear,
        relation: relation.trim(),
        group,
        gender,
        phone: phone.trim(),
        email: email.trim(),
        commPreference,
        notes: notes.trim(),
        photoUrl,
        reminders,
        isDemo: initialPerson?.isDemo ?? false,
      };
      await onSave(person, isNew);
      onClose();
    } catch {
      setError(language === 'en' ? 'Error saving person.' : "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#101D2C]/60 backdrop-blur-sm sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="person-form-title"
    >
      <div className="bg-white dark:bg-[#132234] w-full sm:max-w-xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl border border-[#101D2C]/10 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#101D2C]/8 dark:border-white/10 shrink-0">
          <h2 id="person-form-title" className="font-display text-xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
            {isNew
              ? language === 'en' ? 'Add a person' : 'Ajouter une personne'
              : language === 'en' ? 'Edit person' : 'Modifier la fiche'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'en' ? 'Close form' : 'Fermer le formulaire'}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EFECE4] dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5 flex-1">
          {/* Avatar Upload */}
          <div className="flex items-center gap-4">
            <Avatar firstName={firstName || 'M'} lastName={lastName} photoUrl={photoUrl} group={group} size="lg" />
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#EFECE4] dark:bg-white/10 text-[#101D2C] dark:text-[#F4F2EC] hover:opacity-90 transition-opacity"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {language === 'en' ? 'Add photo' : 'Choisir une photo'}
                </button>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="text-xs text-[#8C929B] hover:text-[#A63D40] transition-colors px-2 py-1"
                  >
                    {language === 'en' ? 'Remove' : 'Retirer'}
                  </button>
                )}
              </div>
              <p className="text-xs text-[#8C929B]">
                {language === 'en' ? 'Optional — initials are used otherwise.' : 'Facultative — des initiales élégantes s’affichent sinon.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-first" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'First name *' : 'Prénom *'}
              </label>
              <input
                id="pf-first"
                type="text"
                required
                maxLength={80}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={language === 'en' ? 'e.g. Camille' : 'Ex. Camille'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm text-[#101D2C] dark:text-[#F4F2EC]"
              />
            </div>
            <div>
              <label htmlFor="pf-last" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Last name' : 'Nom'}
              </label>
              <input
                id="pf-last"
                type="text"
                maxLength={80}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder={language === 'en' ? 'Optional' : 'Facultatif'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm text-[#101D2C] dark:text-[#F4F2EC]"
              />
            </div>
          </div>

          {/* Birthday */}
          <div>
            <p className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              {language === 'en' ? 'Date of birth * (year optional)' : 'Date de naissance * (année facultative)'}
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="pf-day" className="sr-only">Jour</label>
                <input
                  id="pf-day"
                  type="number"
                  min={1}
                  max={31}
                  required
                  value={birthDay}
                  onChange={(e) => setBirthDay(e.target.value)}
                  placeholder="Jour"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="pf-month" className="sr-only">Mois</label>
                <select
                  id="pf-month"
                  value={birthMonth}
                  onChange={(e) => setBirthMonth(e.target.value)}
                  className="w-full px-2.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
                >
                  {months.map((m, idx) => (
                    <option key={m} value={idx + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pf-year" className="sr-only">Année (facultatif)</label>
                <input
                  id="pf-year"
                  type="number"
                  min={1900}
                  max={new Date().getFullYear()}
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  placeholder={language === 'en' ? 'Year' : 'Année'}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-relation" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Relationship' : 'Relation'}
              </label>
              <input
                id="pf-relation"
                type="text"
                maxLength={80}
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder={language === 'en' ? 'e.g. Sister, Best friend' : 'Ex. Maman, Meilleur ami'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pf-group" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Group' : 'Groupe'}
              </label>
              <select
                id="pf-group"
                value={group}
                onChange={(e) => setGroup(e.target.value as GroupType)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                {(Object.keys(groupLabels) as GroupType[]).map((k) => (
                  <option key={k} value={k}>
                    {groupLabels[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-phone" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Phone' : 'Téléphone'}
              </label>
              <input
                id="pf-phone"
                type="tel"
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+33 6 00 00 00 00"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="pf-email" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Email (optional)' : 'Adresse e-mail (facultatif)'}
              </label>
              <input
                id="pf-email"
                type="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.fr"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-pref" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Preferred channel' : 'Canal préféré'}
              </label>
              <select
                id="pf-pref"
                value={commPreference}
                onChange={(e) => setCommPreference(e.target.value as CommPreference)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                {(Object.keys(COMM_LABELS) as CommPreference[]).map((k) => (
                  <option key={k} value={k}>
                    {COMM_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pf-gender" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Gender (optional, for grammar)' : 'Genre (facultatif, pour les accords)'}
              </label>
              <select
                id="pf-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as GenderType)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                <option value="">{language === 'en' ? 'Not specified' : 'Non précisé'}</option>
                <option value="femme">{language === 'en' ? 'Female' : 'Femme'}</option>
                <option value="homme">{language === 'en' ? 'Male' : 'Homme'}</option>
                <option value="autre">{language === 'en' ? 'Other' : 'Autre'}</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pf-notes" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              {language === 'en' ? 'Personal notes (tastes, gifts, memories)' : 'Notes personnelles (goûts, idées, attentions)'}
            </label>
            <textarea
              id="pf-notes"
              rows={3}
              maxLength={1500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === 'en' ? 'Favorite flowers, books, upcoming plans...' : 'Ce qui lui fait plaisir, souvenirs, projets...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm resize-none"
            />
          </div>

          {/* Custom Reminder Toggles */}
          <div>
            <p className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-2">
              {language === 'en' ? 'Automatic reminders' : 'Rappels automatiques'}
            </p>
            <div className="flex flex-wrap gap-2">
              {([
                ['d30', language === 'en' ? 'D-30' : 'J-30'],
                ['d7', language === 'en' ? 'D-7' : 'J-7'],
                ['d3', language === 'en' ? 'D-3' : 'J-3'],
                ['d1', language === 'en' ? 'D-1' : 'J-1'],
                ['d0', language === 'en' ? 'Same day' : 'Jour J'],
              ] as const).map(([key, label]) => {
                const active = reminders[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setReminders((prev) => ({ ...prev, [key]: !prev[key] }))}
                    aria-pressed={active}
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
          </div>

          {error && (
            <p role="alert" className="text-sm text-[#A63D40] dark:text-[#F09A9C] bg-[#A63D40]/10 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#101D2C]/8 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-[#5F6873] dark:text-[#B4BAC3] hover:bg-[#EFECE4] dark:hover:bg-white/10 transition-colors min-h-[44px]"
            >
              {language === 'en' ? 'Cancel' : 'Annuler'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-medium bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] hover:opacity-90 disabled:opacity-60 transition-opacity min-h-[44px]"
            >
              {saving
                ? language === 'en' ? 'Saving...' : 'Enregistrement...'
                : language === 'en' ? 'Save' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
