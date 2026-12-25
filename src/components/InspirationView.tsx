import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Image as ImageIcon,
  MessageCircle,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  WISH_CATEGORIES,
  WISH_TONES,
  type Celebration,
  type Language,
  type Person,
  type WishDraft,
  type WishLength,
} from '../types';
import { calculateCountdown, getPersonFullName } from '../utils/countdown';
import { getQuickWishShareUrl } from '../utils/exportUtils';

interface InspirationViewProps {
  people: Person[];
  initialPersonId?: string;
  drafts: WishDraft[];
  language: Language;
  ownerId: string;
  now: Date;
  onSaveDraft: (draft: WishDraft) => Promise<void> | void;
  onDeleteDraft: (id: string) => Promise<void> | void;
  onIncrementGenerated: () => void;
  onOpenCardStudio: (personName: string, message: string, dateLabel: string) => void;
  onLogSentCelebration: (cel: Celebration) => Promise<void> | void;
}

export const InspirationView: React.FC<InspirationViewProps> = ({
  people,
  initialPersonId,
  drafts,
  language,
  ownerId,
  now,
  onSaveDraft,
  onDeleteDraft,
  onIncrementGenerated,
  onOpenCardStudio,
  onLogSentCelebration,
}) => {
  const [selectedPersonId, setSelectedPersonId] = useState(initialPersonId || people[0]?.id || '');
  const [categoryId, setCategoryId] = useState(WISH_CATEGORIES[0].id);
  const [subTheme, setSubTheme] = useState(WISH_CATEGORIES[0].subThemes[0]);
  const [toneId, setToneId] = useState(WISH_TONES[0].id);
  const [length, setLength] = useState<WishLength>('moyen');
  const [emotionLevel, setEmotionLevel] = useState(3);
  const [customTheme, setCustomTheme] = useState('');

  const [generatedText, setGeneratedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState('');

  const selectedPerson = useMemo(
    () => people.find((p) => p.id === selectedPersonId) || null,
    [people, selectedPersonId]
  );

  const activeCategory = useMemo(
    () => WISH_CATEGORIES.find((c) => c.id === categoryId) || WISH_CATEGORIES[0],
    [categoryId]
  );

  const activeTone = useMemo(
    () => WISH_TONES.find((t) => t.id === toneId) || WISH_TONES[0],
    [toneId]
  );

  const handleCategoryChange = (nextId: string) => {
    setCategoryId(nextId);
    const found = WISH_CATEGORIES.find((c) => c.id === nextId);
    if (found) setSubTheme(found.subThemes[0]);
  };

  const generate = async (
    refinement: 'initial' | 'regenerate' | 'touching' | 'spiritual' | 'elegant' | 'shorten'
  ) => {
    setLoading(true);
    setError('');
    setSavedToast('');
    try {
      const countdown = selectedPerson
        ? calculateCountdown(selectedPerson.birthMonth, selectedPerson.birthDay, selectedPerson.birthYear, now)
        : null;

      const resp = await fetch('/api/inspiration/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personName: selectedPerson ? getPersonFullName(selectedPerson) : '',
          relation: selectedPerson?.relation || '',
          group: selectedPerson?.group || '',
          gender: selectedPerson?.gender || '',
          ageTurning: countdown?.ageTurning ?? null,
          notes: selectedPerson?.notes || '',
          commPreference: selectedPerson?.commPreference || 'whatsapp',
          category: language === 'en' ? activeCategory.labelEn : activeCategory.labelFr,
          subTheme,
          tone: language === 'en' ? activeTone.labelEn : activeTone.labelFr,
          length,
          emotionLevel,
          customTheme,
          language,
          refinement,
          previousMessage: generatedText,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.message) {
        setError(data?.error || (language === 'en' ? 'Could not generate message.' : 'Impossible de générer le message.'));
        return;
      }
      setGeneratedText(data.message);
      onIncrementGenerated();
    } catch {
      setError(language === 'en' ? 'Network error while generating.' : 'Erreur réseau pendant la génération.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedText) return;
    try {
      await navigator.clipboard.writeText(generatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(language === 'en' ? 'Copy failed.' : 'Impossible de copier le texte.');
    }
  };

  const handleSaveDraft = async () => {
    if (!generatedText.trim()) return;
    const draft: WishDraft = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ownerId,
      personId: selectedPerson?.id || '',
      personName: selectedPerson ? getPersonFullName(selectedPerson) : language === 'en' ? 'General' : 'Général',
      category: language === 'en' ? activeCategory.labelEn : activeCategory.labelFr,
      tone: language === 'en' ? activeTone.labelEn : activeTone.labelFr,
      length,
      text: generatedText.trim(),
    };
    await onSaveDraft(draft);
    setSavedToast(language === 'en' ? 'Saved as draft (not marked as sent).' : 'Enregistré en brouillon (non marqué comme envoyé).');
    setTimeout(() => setSavedToast(''), 2600);
  };

  const handleMarkSent = async () => {
    if (!generatedText.trim() || !selectedPerson) return;
    await onLogSentCelebration({
      id: `cel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ownerId,
      personId: selectedPerson.id,
      personName: getPersonFullName(selectedPerson),
      year: now.getFullYear(),
      message: generatedText.trim(),
      category: language === 'en' ? activeCategory.labelEn : activeCategory.labelFr,
      tone: language === 'en' ? activeTone.labelEn : activeTone.labelFr,
      sentVia: selectedPerson.commPreference,
      isDemo: false,
    });
    setSavedToast(
      language === 'en'
        ? 'Added to Memory of past years.'
        : 'Ajouté à la Mémoire des années de cette personne.'
    );
    setTimeout(() => setSavedToast(''), 2600);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
          {language === 'en' ? 'My inspiration' : 'Mon inspiration'}
        </h1>
        <p className="mt-1 text-sm text-[#8C929B]">
          {language === 'en'
            ? 'Compose sincere, original wishes tailored to each person. Generated texts are always drafts until you choose to send them.'
            : 'Composez des souhaits sincères et uniques selon chaque proche. Les textes générés restent des brouillons tant que vous ne les envoyez pas.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Column */}
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 space-y-5">
          <div>
            <label htmlFor="insp-person" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              {language === 'en' ? 'Recipient' : 'Destinataire'}
            </label>
            <select
              id="insp-person"
              value={selectedPersonId}
              onChange={(e) => setSelectedPersonId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
            >
              <option value="">{language === 'en' ? 'General recipient' : 'Sans destinataire précis'}</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {getPersonFullName(p)} {p.relation ? `(${p.relation})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="insp-cat" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              {language === 'en' ? 'Wish category' : 'Catégorie de message'}
            </label>
            <select
              id="insp-cat"
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
            >
              {WISH_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'en' ? c.labelEn : c.labelFr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-2">
              {language === 'en' ? 'Main nuance' : 'Intention principale'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {activeCategory.subThemes.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSubTheme(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    subTheme === st
                      ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
                      : 'bg-[#EFECE4]/70 dark:bg-white/8 text-[#5F6873] dark:text-[#B4BAC3]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="insp-tone" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Tone' : 'Ton du message'}
              </label>
              <select
                id="insp-tone"
                value={toneId}
                onChange={(e) => setToneId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                {WISH_TONES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {language === 'en' ? t.labelEn : t.labelFr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="insp-length" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
                {language === 'en' ? 'Length' : 'Longueur'}
              </label>
              <select
                id="insp-length"
                value={length}
                onChange={(e) => setLength(e.target.value as WishLength)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                <option value="court">{language === 'en' ? 'Short (WhatsApp/SMS)' : 'Court (WhatsApp/SMS)'}</option>
                <option value="moyen">{language === 'en' ? 'Balanced' : 'Moyen & équilibré'}</option>
                <option value="long">{language === 'en' ? 'Detailed letter' : 'Long & détaillé'}</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              <label htmlFor="insp-emotion">
                {language === 'en' ? 'Emotional warmth' : "Degré d'émotion"}
              </label>
              <span className="tabular-nums font-medium">{emotionLevel}/5</span>
            </div>
            <input
              id="insp-emotion"
              type="range"
              min={1}
              max={5}
              value={emotionLevel}
              onChange={(e) => setEmotionLevel(Number(e.target.value))}
              className="w-full accent-[#B89347]"
            />
          </div>

          <div>
            <label htmlFor="insp-theme" className="block text-xs font-medium text-[#5F6873] dark:text-[#B4BAC3] mb-1.5">
              {language === 'en' ? 'Personal detail or theme (optional)' : 'Détail ou thème particulier (facultatif)'}
            </label>
            <input
              id="insp-theme"
              type="text"
              maxLength={200}
              value={customTheme}
              onChange={(e) => setCustomTheme(e.target.value)}
              placeholder={language === 'en' ? 'e.g. starting a new chapter in Lyon' : 'Ex. nouveau projet, voyage au Japon...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => generate('initial')}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-semibold hover:opacity-92 disabled:opacity-60 transition-opacity min-h-[48px]"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {loading
                ? language === 'en' ? 'Writing...' : 'Rédaction en cours...'
                : language === 'en' ? 'Generate message' : 'Générer un message'}
            </span>
          </button>
        </section>

        {/* Output & Refinement Column */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          <div className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6 sm:p-8 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#101D2C]/6 dark:border-white/8">
              <p className="text-xs text-[#8C929B]">
                {language === 'en'
                  ? 'Draft proposal · never sent automatically'
                  : 'Brouillon suggéré · jamais envoyé automatiquement'}
              </p>
              {selectedPerson && (
                <span className="text-xs font-medium text-[#B89347] dark:text-[#D8B66C]">
                  {selectedPerson.firstName}
                </span>
              )}
            </div>

            {error && (
              <div role="alert" className="mt-4 px-4 py-3 rounded-xl bg-[#A63D40]/10 text-sm text-[#A63D40] dark:text-[#F09A9C]">
                {error}
              </div>
            )}

            <div className="flex-1 my-5 min-h-[180px] flex flex-col">
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-sm text-[#8C929B] gap-3">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#B89347]" />
                  <span>{language === 'en' ? 'Crafting a heartfelt note...' : 'Composition d’un mot sincère...'}</span>
                </div>
              ) : generatedText ? (
                <textarea
                  aria-label={language === 'en' ? 'Generated wish draft' : 'Texte du message généré'}
                  value={generatedText}
                  onChange={(e) => setGeneratedText(e.target.value)}
                  rows={8}
                  className="w-full flex-1 bg-transparent font-display text-lg sm:text-xl leading-relaxed text-[#101D2C] dark:text-[#F4F2EC] resize-none focus:outline-none"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8">
                  <p className="font-display text-xl text-[#101D2C] dark:text-[#F4F2EC]">
                    {language === 'en'
                      ? 'The perfect wish starts here'
                      : 'Le message parfait commence ici'}
                  </p>
                  <p className="mt-2 text-sm text-[#8C929B] max-w-md">
                    {language === 'en'
                      ? 'Choose a recipient and tone on the left, then generate a custom message ready for your review.'
                      : 'Choisissez un proche et une intention à gauche, puis générez une proposition à relire et personnaliser.'}
                  </p>
                </div>
              )}
            </div>

            {generatedText && (
              <>
                {/* Refinement actions */}
                <div className="flex flex-wrap gap-2 pb-5 border-b border-[#101D2C]/6 dark:border-white/8">
                  {([
                    ['regenerate', language === 'en' ? 'Another version' : 'Générer un autre'],
                    ['touching', language === 'en' ? 'More touching' : 'Plus touchant'],
                    ['spiritual', language === 'en' ? 'More spiritual' : 'Plus spirituel'],
                    ['elegant', language === 'en' ? 'More elegant' : 'Plus élégant'],
                    ['shorten', language === 'en' ? 'Shorten' : 'Raccourcir'],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      disabled={loading}
                      onClick={() => generate(key)}
                      className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[#EFECE4]/80 dark:bg-white/8 hover:bg-[#D8B66C]/25 text-[#101D2C] dark:text-[#F4F2EC] transition-colors disabled:opacity-50"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Copy / Share / Card / Save actions */}
                <div className="pt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-xs font-medium min-h-[42px]"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? (language === 'en' ? 'Copied' : 'Copié') : (language === 'en' ? 'Copy' : 'Copier')}
                  </button>
                  <a
                    href={getQuickWishShareUrl('whatsapp', generatedText, selectedPerson || undefined)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F8A6B] text-white text-xs font-medium min-h-[42px]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={getQuickWishShareUrl('sms', generatedText, selectedPerson || undefined)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101D2C]/15 dark:border-white/15 text-xs font-medium min-h-[42px]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    SMS
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCardStudio(
                        selectedPerson ? getPersonFullName(selectedPerson) : language === 'en' ? 'For you' : 'Pour toi',
                        generatedText,
                        new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'long' }).format(now)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101D2C]/15 dark:border-white/15 text-xs font-medium min-h-[42px]"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    {language === 'en' ? 'Card' : 'Carte'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101D2C]/15 dark:border-white/15 text-xs font-medium min-h-[42px]"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    {language === 'en' ? 'Save draft' : 'Sauver brouillon'}
                  </button>
                  {selectedPerson && (
                    <button
                      type="button"
                      onClick={handleMarkSent}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium text-[#4F8A6B] hover:bg-[#4F8A6B]/10 min-h-[42px]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {language === 'en' ? 'Log as sent' : "J'ai envoyé ce message"}
                    </button>
                  )}
                </div>

                {savedToast && (
                  <p className="mt-3 text-xs font-medium text-[#4F8A6B]" role="status">
                    {savedToast}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Saved Drafts */}
          {drafts.length > 0 && (
            <div className="rounded-3xl bg-white dark:bg-[#132234] border border-[#101D2C]/8 dark:border-white/10 p-6">
              <h2 className="font-display text-lg font-semibold mb-3">
                {language === 'en' ? 'Saved drafts' : 'Brouillons enregistrés'}
              </h2>
              <ul className="divide-y divide-[#101D2C]/6 dark:divide-white/8">
                {drafts.slice(0, 5).map((d) => (
                  <li key={d.id} className="py-3 flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setGeneratedText(d.text)}
                      className="text-left flex-1 min-w-0"
                    >
                      <p className="text-xs text-[#8C929B]">
                        {d.personName} · {d.category} · {language === 'en' ? 'Draft' : 'Brouillon'}
                      </p>
                      <p className="mt-1 text-sm text-[#101D2C] dark:text-[#F4F2EC] line-clamp-2">{d.text}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(d.id)}
                      aria-label={language === 'en' ? 'Delete draft' : 'Supprimer le brouillon'}
                      className="p-2 text-[#8C929B] hover:text-[#A63D40]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
