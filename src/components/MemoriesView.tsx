import React, { useMemo, useRef, useState } from 'react';
import { Plus, Search, Trash2, Upload, X } from 'lucide-react';
import type { Language, Memory, Person, UserProfile } from '../types';
import { formatFullDate, getPersonFullName } from '../utils/countdown';
import { compressImageToDataUrl } from '../utils/exportUtils';
import { getTranslations } from '../utils/i18n';

interface MemoriesViewProps {
  memories: Memory[];
  people: Person[];
  profile: UserProfile;
  ownerId: string;
  language: Language;
  defaultDate?: string;
  defaultPersonId?: string;
  onSaveMemory: (m: Memory, isNew: boolean) => Promise<void> | void;
  onDeleteMemory: (id: string) => Promise<void> | void;
  onAddCategory: (cat: string) => void;
}

export const MemoriesView: React.FC<MemoriesViewProps> = ({
  memories,
  people,
  profile,
  ownerId,
  language,
  defaultDate,
  defaultPersonId,
  onSaveMemory,
  onDeleteMemory,
  onAddCategory,
}) => {
  const t = getTranslations(language);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showForm, setShowForm] = useState(Boolean(defaultDate || defaultPersonId));
  const [newCategoryName, setNewCategoryName] = useState('');

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState(profile.customMemoryCategories[0] || 'Famille');
  const [personId, setPersonId] = useState(defaultPersonId || '');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [formError, setFormError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const personMap = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memories
      .filter((m) => {
        if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
        if (!q) return true;
        return `${m.title} ${m.description} ${m.category}`.toLowerCase().includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [memories, search, categoryFilter]);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setPhotoUrl(await compressImageToDataUrl(file, 480, 0.72));
    } catch {
      setFormError(language === 'en' ? 'Unable to load image.' : 'Impossible de charger cette image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError(language === 'en' ? 'Title is required.' : 'Le titre est requis.');
      return;
    }
    await onSaveMemory(
      {
        id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ownerId,
        title: title.trim(),
        date,
        category,
        description: description.trim(),
        personId,
        photoUrl,
        isDemo: false,
      },
      true
    );
    setTitle('');
    setDescription('');
    setPhotoUrl('');
    setFormError('');
    setShowForm(false);
  };

  const handleCreateCategory = () => {
    const cleaned = newCategoryName.trim();
    if (!cleaned || profile.customMemoryCategories.includes(cleaned)) return;
    onAddCategory(cleaned);
    setCategory(cleaned);
    setNewCategoryName('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
            {t.nav.memories}
          </h1>
          <p className="mt-1 text-sm text-[#8C929B]">
            {language === 'en'
              ? 'Weddings, graduations, first meetings, and family milestones.'
              : 'Rencontres, mariages, baptêmes, diplômes et dates gravées dans votre histoire.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium min-h-[44px] self-start"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? t.common.close : language === 'en' ? 'Add memory' : 'Ajouter un souvenir'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mem-title" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Title *' : 'Titre du souvenir *'}
              </label>
              <input
                id="mem-title"
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={language === 'en' ? 'e.g. Graduation day' : 'Ex. Notre première rencontre'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              />
            </div>
            <div>
              <label htmlFor="mem-date" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Date *' : 'Date *'}
              </label>
              <input
                id="mem-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mem-cat" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Category' : 'Catégorie'}
              </label>
              <select
                id="mem-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                {profile.customMemoryCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mem-person" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Linked person (optional)' : 'Personne associée (facultatif)'}
              </label>
              <select
                id="mem-person"
                value={personId}
                onChange={(e) => setPersonId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                <option value="">{language === 'en' ? 'None' : 'Aucune'}</option>
                {people.map((p) => (
                  <option key={p.id} value={p.id}>{getPersonFullName(p)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom category creator */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              maxLength={40}
              placeholder={language === 'en' ? 'Create custom category...' : 'Créer une nouvelle catégorie...'}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-xs"
            />
            <button
              type="button"
              onClick={handleCreateCategory}
              className="px-3.5 py-2 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium"
            >
              + {t.common.add}
            </button>
          </div>

          <div>
            <label htmlFor="mem-desc" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              {language === 'en' ? 'Description' : 'Histoire du souvenir'}
            </label>
            <textarea
              id="mem-desc"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium"
              >
                <Upload className="w-3.5 h-3.5" />
                {language === 'en' ? 'Optional photo' : 'Photo facultative'}
              </button>
              {photoUrl && <span className="text-xs text-[#4F8A6B]">{language === 'en' ? 'Photo ready' : 'Photo ajoutée'}</span>}
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium min-h-[42px]"
            >
              {t.common.save}
            </button>
          </div>

          {formError && <p role="alert" className="text-xs text-[#A63D40]">{formError}</p>}
        </form>
      )}

      {/* Search & Category filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C929B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'en' ? 'Search memories...' : 'Rechercher un souvenir...'}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm"
          />
        </div>
        <select
          aria-label={language === 'en' ? 'Filter by category' : 'Filtrer par catégorie'}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 text-sm"
        >
          <option value="all">{language === 'en' ? 'All categories' : 'Toutes les catégories'}</option>
          {profile.customMemoryCategories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Memories grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-10 text-center text-sm text-[#8C929B]">
          {language === 'en' ? 'No memories recorded yet.' : 'Aucun souvenir enregistré pour le moment.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((m) => {
            const linked = personMap.get(m.personId);
            return (
              <article
                key={m.id}
                className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 overflow-hidden flex flex-col"
              >
                {m.photoUrl && (
                  <img
                    src={m.photoUrl}
                    alt={m.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-52 object-cover"
                  />
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#8C929B]">
                        {formatFullDate(m.date, language, profile.dateFormat)}
                        {' · '}
                        {m.category}
                        {linked ? ` · ${linked.firstName}` : ''}
                        {m.isDemo ? ` · ${t.common.demoTag}` : ''}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
                        {m.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMemory(m.id)}
                      aria-label={`Supprimer "${m.title}"`}
                      className="p-2 text-[#8C929B] hover:text-[#A63D40] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {m.description && (
                    <p className="mt-3 text-sm text-[#5F6873] dark:text-[#B4BAC3] leading-relaxed flex-1">
                      {m.description}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
