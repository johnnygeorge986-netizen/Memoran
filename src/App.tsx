import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookHeart,
  CalendarDays,
  Home,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import {
  addCelebrationToFirestore,
  addWishDraftToFirestore,
  deleteManyFromFirestore,
  deleteMemoryFromFirestore,
  deletePersonFromFirestore,
  deleteReminderFromFirestore,
  deleteWishDraftFromFirestore,
  ensureUserProfile,
  saveMemoryToFirestore,
  savePersonToFirestore,
  saveReminderToFirestore,
  seedDemoRecordsToFirestore,
  updateUserProfile,
} from './lib/firestoreService';
import {
  type AppView,
  type Celebration,
  type CommPreference,
  type Memory,
  type Person,
  type Reminder,
  type UserProfile,
  type WishDraft,
} from './types';
import { buildDemoSeedData, createDefaultProfile } from './data/demoData';
import { formatBirthdayDate, getPersonFullName } from './utils/countdown';
import { getTranslations } from './utils/i18n';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MemorAnLogo } from './components/Logo';
import { WelcomeView } from './components/WelcomeView';
import { DashboardView } from './components/DashboardView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const PeopleView = lazy(() => import('./components/PeopleView').then((m) => ({ default: m.PeopleView })));
const PersonDetailView = lazy(() => import('./components/PersonDetailView').then((m) => ({ default: m.PersonDetailView })));
const CalendarView = lazy(() => import('./components/CalendarView').then((m) => ({ default: m.CalendarView })));
const InspirationView = lazy(() => import('./components/InspirationView').then((m) => ({ default: m.InspirationView })));
const MemoriesView = lazy(() => import('./components/MemoriesView').then((m) => ({ default: m.MemoriesView })));
const RemindersView = lazy(() => import('./components/RemindersView').then((m) => ({ default: m.RemindersView })));
const StatsView = lazy(() => import('./components/StatsView').then((m) => ({ default: m.StatsView })));
const ProfileSettingsView = lazy(() => import('./components/ProfileSettingsView').then((m) => ({ default: m.ProfileSettingsView })));
const PersonFormModal = lazy(() => import('./components/PersonFormModal').then((m) => ({ default: m.PersonFormModal })));
const CardModal = lazy(() => import('./components/CardModal').then((m) => ({ default: m.CardModal })));
const PinLockModal = lazy(() => import('./components/PinLockModal').then((m) => ({ default: m.PinLockModal })));

const LOCAL_DEMO_KEY = 'memoran_demo_state_v1';

interface LocalDemoState {
  profile: UserProfile;
  people: Person[];
  memories: Memory[];
  reminders: Reminder[];
  celebrations: Celebration[];
  wishes: WishDraft[];
}

function loadLocalDemoState(): LocalDemoState {
  try {
    const raw = localStorage.getItem(LOCAL_DEMO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDemoState;
      if (parsed && parsed.profile && Array.isArray(parsed.people)) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupted local storage
  }
  const seed = buildDemoSeedData('local-demo', new Date());
  return {
    profile: createDefaultProfile('local-demo', 'Clara'),
    ...seed,
  };
}

function MemorAnShell() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return true;
    return localStorage.getItem('memoran_session_mode') === 'demo';
  });

  const [view, setView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'dashboard';
    return localStorage.getItem('memoran_session_mode') === 'demo' ? 'dashboard' : 'welcome';
  });

  const [now, setNow] = useState<Date>(() => new Date());

  // Live 1-second clock for dynamic countdown
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Application state
  const [profile, setProfile] = useState<UserProfile>(() => createDefaultProfile('local-demo', 'Clara'));
  const [people, setPeople] = useState<Person[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [celebrations, setCelebrations] = useState<Celebration[]>([]);
  const [wishes, setWishes] = useState<WishDraft[]>([]);

  const [selectedPersonId, setSelectedPersonId] = useState<string>('');
  const [inspirationPersonId, setInspirationPersonId] = useState<string>('');
  const [memoryDefaultDate, setMemoryDefaultDate] = useState<string | undefined>(undefined);
  const [memoryDefaultPerson, setMemoryDefaultPerson] = useState<string | undefined>(undefined);
  const [reminderDefaultDate, setReminderDefaultDate] = useState<string | undefined>(undefined);
  const [reminderDefaultPerson, setReminderDefaultPerson] = useState<string | undefined>(undefined);

  // Modals
  const [personModalOpen, setPersonModalOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [personDefaultDate, setPersonDefaultDate] = useState<{ month: number; day: number } | null>(null);

  const [cardModalState, setCardModalState] = useState<{
    open: boolean;
    personName: string;
    dateLabel: string;
    message: string;
  }>({ open: false, personName: '', dateLabel: '', message: '' });

  const [celModalPerson, setCelModalPerson] = useState<Person | null>(null);
  const [celMessage, setCelMessage] = useState('');
  const [celChannel, setCelChannel] = useState<CommPreference>('whatsapp');

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  }>({ open: false, title: '', description: '', confirmLabel: '', onConfirm: () => {} });

  const [pinUnlocked, setPinUnlocked] = useState(false);

  // Sync Tailwind dark mode class with profile theme
  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [profile.theme]);

  // Listen to Firebase Auth state (with offline/slow-network fallback so installed PWA always opens)
  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setAuthReady(true);
    }, 2500);
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      window.clearTimeout(fallbackTimer);
      setUser(fbUser);
      setAuthReady(true);
      if (fbUser) {
        setIsDemoMode(false);
        localStorage.removeItem('memoran_session_mode');
        setView((prev) => (prev === 'welcome' ? 'dashboard' : prev));
        try {
          await ensureUserProfile(fbUser.uid, fbUser.displayName || fbUser.email?.split('@')[0] || 'Ami');
        } catch (err) {
          console.error(err);
        }
      }
    });
    return () => {
      window.clearTimeout(fallbackTimer);
      unsub();
    };
  }, []);

  // Load demo state from localStorage when in demo mode (not authenticated)
  useEffect(() => {
    if (!authReady || user || !isDemoMode) return;
    const state = loadLocalDemoState();
    setProfile(state.profile);
    setPeople(state.people);
    setMemories(state.memories);
    setReminders(state.reminders);
    setCelebrations(state.celebrations);
    setWishes(state.wishes);
  }, [authReady, user, isDemoMode]);

  // Persist demo state whenever changed
  const persistDemo = (next: LocalDemoState) => {
    try {
      localStorage.setItem(LOCAL_DEMO_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  // Subscribe to Firestore when authenticated
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile({ ...data, ownerId: uid });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const unsubPeople = onSnapshot(
      query(collection(db, 'users', uid, 'people'), where('ownerId', '==', uid), limit(200)),
      (snap) => {
        setPeople(snap.docs.map((d) => ({ ...(d.data() as Omit<Person, 'id'>), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/people`)
    );

    const unsubMemories = onSnapshot(
      query(collection(db, 'users', uid, 'memories'), where('ownerId', '==', uid), limit(200)),
      (snap) => {
        setMemories(snap.docs.map((d) => ({ ...(d.data() as Omit<Memory, 'id'>), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/memories`)
    );

    const unsubReminders = onSnapshot(
      query(collection(db, 'users', uid, 'reminders'), where('ownerId', '==', uid), limit(200)),
      (snap) => {
        setReminders(snap.docs.map((d) => ({ ...(d.data() as Omit<Reminder, 'id'>), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/reminders`)
    );

    const unsubCels = onSnapshot(
      query(collection(db, 'users', uid, 'celebrations'), where('ownerId', '==', uid), limit(200)),
      (snap) => {
        setCelebrations(snap.docs.map((d) => ({ ...(d.data() as Omit<Celebration, 'id'>), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/celebrations`)
    );

    const unsubWishes = onSnapshot(
      query(collection(db, 'users', uid, 'wishes'), where('ownerId', '==', uid), limit(100)),
      (snap) => {
        setWishes(snap.docs.map((d) => ({ ...(d.data() as Omit<WishDraft, 'id'>), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/wishes`)
    );

    return () => {
      unsubProfile();
      unsubPeople();
      unsubMemories();
      unsubReminders();
      unsubCels();
      unsubWishes();
    };
  }, [authReady, uid]);

  const ownerId = uid || 'local-demo';
  const lang = profile.language;
  const t = getTranslations(lang);

  const hasDemoData = useMemo(
    () =>
      people.some((p) => p.isDemo) ||
      memories.some((m) => m.isDemo) ||
      reminders.some((r) => r.isDemo) ||
      celebrations.some((c) => c.isDemo),
    [people, memories, reminders, celebrations]
  );

  // Auth Handlers
  const handleSignInGoogle = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error(err);
      setAuthError(
        lang === 'en'
          ? 'Sign-in was cancelled or blocked. You can also explore demo mode.'
          : 'La connexion a été annulée ou bloquée. Vous pouvez aussi explorer la démo.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStartDemo = () => {
    localStorage.setItem('memoran_session_mode', 'demo');
    setIsDemoMode(true);
    const state = loadLocalDemoState();
    setProfile(state.profile);
    setPeople(state.people);
    setMemories(state.memories);
    setReminders(state.reminders);
    setCelebrations(state.celebrations);
    setWishes(state.wishes);
    setView('dashboard');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    localStorage.removeItem('memoran_session_mode');
    setIsDemoMode(false);
    setPeople([]);
    setMemories([]);
    setReminders([]);
    setCelebrations([]);
    setWishes([]);
    setView('welcome');
  };

  // Unified CRUD Handlers (Firestore if signed in, localStorage if demo)
  const handleUpdateProfile = async (patch: Partial<UserProfile>) => {
    const nextProfile = { ...profile, ...patch };
    setProfile(nextProfile);
    if (uid) {
      await updateUserProfile(uid, patch);
    } else {
      persistDemo({ profile: nextProfile, people, memories, reminders, celebrations, wishes });
    }
  };

  const handleSavePerson = async (person: Person, isNew: boolean) => {
    if (uid) {
      await savePersonToFirestore(uid, person, isNew);
    } else {
      const nextPeople = isNew
        ? [...people, person]
        : people.map((p) => (p.id === person.id ? person : p));
      setPeople(nextPeople);
      persistDemo({ profile, people: nextPeople, memories, reminders, celebrations, wishes });
    }
  };

  const handleDeletePerson = async (personId: string) => {
    if (uid) {
      await deletePersonFromFirestore(uid, personId);
    } else {
      const nextPeople = people.filter((p) => p.id !== personId);
      setPeople(nextPeople);
      persistDemo({ profile, people: nextPeople, memories, reminders, celebrations, wishes });
    }
    if (selectedPersonId === personId) {
      setSelectedPersonId('');
      setView('people');
    }
  };

  const handleSaveMemory = async (memory: Memory, isNew: boolean) => {
    if (uid) {
      await saveMemoryToFirestore(uid, memory, isNew);
    } else {
      const nextMemories = isNew
        ? [memory, ...memories]
        : memories.map((m) => (m.id === memory.id ? memory : m));
      setMemories(nextMemories);
      persistDemo({ profile, people, memories: nextMemories, reminders, celebrations, wishes });
    }
  };

  const handleDeleteMemory = async (id: string) => {
    if (uid) {
      await deleteMemoryFromFirestore(uid, id);
    } else {
      const nextMemories = memories.filter((m) => m.id !== id);
      setMemories(nextMemories);
      persistDemo({ profile, people, memories: nextMemories, reminders, celebrations, wishes });
    }
  };

  const handleSaveReminder = async (reminder: Reminder, isNew: boolean) => {
    if (uid) {
      await saveReminderToFirestore(uid, reminder, isNew);
    } else {
      const nextReminders = isNew
        ? [reminder, ...reminders]
        : reminders.map((r) => (r.id === reminder.id ? reminder : r));
      setReminders(nextReminders);
      persistDemo({ profile, people, memories, reminders: nextReminders, celebrations, wishes });
    }
  };

  const handleToggleReminder = async (reminder: Reminder) => {
    await handleSaveReminder({ ...reminder, completed: !reminder.completed }, false);
  };

  const handleDeleteReminder = async (id: string) => {
    if (uid) {
      await deleteReminderFromFirestore(uid, id);
    } else {
      const nextReminders = reminders.filter((r) => r.id !== id);
      setReminders(nextReminders);
      persistDemo({ profile, people, memories, reminders: nextReminders, celebrations, wishes });
    }
  };

  const handleAddCelebration = async (cel: Celebration) => {
    if (uid) {
      await addCelebrationToFirestore(uid, cel);
    } else {
      const nextCels = [cel, ...celebrations];
      setCelebrations(nextCels);
      persistDemo({ profile, people, memories, reminders, celebrations: nextCels, wishes });
    }
  };

  const handleSaveWishDraft = async (draft: WishDraft) => {
    if (uid) {
      await addWishDraftToFirestore(uid, draft);
    } else {
      const nextWishes = [draft, ...wishes];
      setWishes(nextWishes);
      persistDemo({ profile, people, memories, reminders, celebrations, wishes: nextWishes });
    }
  };

  const handleDeleteWishDraft = async (id: string) => {
    if (uid) {
      await deleteWishDraftFromFirestore(uid, id);
    } else {
      const nextWishes = wishes.filter((w) => w.id !== id);
      setWishes(nextWishes);
      persistDemo({ profile, people, memories, reminders, celebrations, wishes: nextWishes });
    }
  };

  const handleRemoveDemoData = () => {
    setConfirmState({
      open: true,
      title: lang === 'en' ? 'Remove demo records?' : 'Supprimer les données de démonstration ?',
      description:
        lang === 'en'
          ? 'Only sample entries marked as demo will be removed. Your personal entries remain intact.'
          : 'Seuls les exemples identifiés comme données de démonstration seront supprimés. Vos ajouts personnels restent intacts.',
      confirmLabel: lang === 'en' ? 'Remove demo' : 'Supprimer la démo',
      destructive: true,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, open: false }));
        if (uid) {
          const items = [
            ...people.filter((p) => p.isDemo).map((p) => ({ sub: 'people' as const, id: p.id })),
            ...memories.filter((m) => m.isDemo).map((m) => ({ sub: 'memories' as const, id: m.id })),
            ...reminders.filter((r) => r.isDemo).map((r) => ({ sub: 'reminders' as const, id: r.id })),
            ...celebrations.filter((c) => c.isDemo).map((c) => ({ sub: 'celebrations' as const, id: c.id })),
          ];
          await deleteManyFromFirestore(uid, items);
        } else {
          const nextPeople = people.filter((p) => !p.isDemo);
          const nextMemories = memories.filter((m) => !m.isDemo);
          const nextReminders = reminders.filter((r) => !r.isDemo);
          const nextCels = celebrations.filter((c) => !c.isDemo);
          setPeople(nextPeople);
          setMemories(nextMemories);
          setReminders(nextReminders);
          setCelebrations(nextCels);
          persistDemo({ profile, people: nextPeople, memories: nextMemories, reminders: nextReminders, celebrations: nextCels, wishes });
        }
      },
    });
  };

  const handleDeleteAllData = () => {
    setConfirmState({
      open: true,
      title: lang === 'en' ? 'Delete all my data?' : 'Supprimer toutes mes données ?',
      description:
        lang === 'en'
          ? 'This permanently removes all people, memories, reminders, and history from your memorAn account.'
          : 'Cette action supprime définitivement toutes vos fiches, souvenirs, rappels et historiques dans memorAn.',
      confirmLabel: lang === 'en' ? 'Delete permanently' : 'Supprimer définitivement',
      destructive: true,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, open: false }));
        if (uid) {
          const items = [
            ...people.map((p) => ({ sub: 'people' as const, id: p.id })),
            ...memories.map((m) => ({ sub: 'memories' as const, id: m.id })),
            ...reminders.map((r) => ({ sub: 'reminders' as const, id: r.id })),
            ...celebrations.map((c) => ({ sub: 'celebrations' as const, id: c.id })),
            ...wishes.map((w) => ({ sub: 'wishes' as const, id: w.id })),
          ];
          await deleteManyFromFirestore(uid, items);
        } else {
          localStorage.removeItem(LOCAL_DEMO_KEY);
          setPeople([]);
          setMemories([]);
          setReminders([]);
          setCelebrations([]);
          setWishes([]);
        }
        setView('dashboard');
      },
    });
  };

  const handleImportBackup = async (data: {
    people?: Person[];
    memories?: Memory[];
    reminders?: Reminder[];
    celebrations?: Celebration[];
  }) => {
    if (uid) {
      await seedDemoRecordsToFirestore(uid, {
        people: (data.people || []).map((p) => ({ ...p, ownerId: uid, isDemo: false })),
        memories: (data.memories || []).map((m) => ({ ...m, ownerId: uid, isDemo: false })),
        reminders: (data.reminders || []).map((r) => ({ ...r, ownerId: uid, isDemo: false })),
        celebrations: (data.celebrations || []).map((c) => ({ ...c, ownerId: uid, isDemo: false })),
      });
    } else {
      const nextPeople = data.people?.length ? data.people : people;
      const nextMemories = data.memories?.length ? data.memories : memories;
      const nextReminders = data.reminders?.length ? data.reminders : reminders;
      const nextCels = data.celebrations?.length ? data.celebrations : celebrations;
      setPeople(nextPeople);
      setMemories(nextMemories);
      setReminders(nextReminders);
      setCelebrations(nextCels);
      persistDemo({ profile, people: nextPeople, memories: nextMemories, reminders: nextReminders, celebrations: nextCels, wishes });
    }
  };

  const selectedPerson = people.find((p) => p.id === selectedPersonId) || null;

  // Show welcome screen when not authenticated and not in demo mode
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F7F3] dark:bg-[#0B141F] flex items-center justify-center">
        <MemorAnLogo size={38} />
      </div>
    );
  }

  if (view === 'welcome' && !user && !isDemoMode) {
    return (
      <WelcomeView
        language={lang}
        onSignInGoogle={handleSignInGoogle}
        onStartDemo={handleStartDemo}
        authLoading={authLoading}
        authError={authError}
      />
    );
  }

  // Enforce PIN lock screen when configured
  if (profile.pinHash && !pinUnlocked) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F8F7F3] dark:bg-[#0B141F] flex items-center justify-center"><MemorAnLogo size={38} /></div>}>
        <PinLockModal
          expectedHash={profile.pinHash}
          language={lang}
          onUnlock={() => setPinUnlocked(true)}
        />
      </Suspense>
    );
  }

  const primaryNav: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: t.nav.home, icon: Home },
    { id: 'people', label: t.nav.people, icon: Users },
    { id: 'calendar', label: t.nav.calendar, icon: CalendarDays },
    { id: 'inspiration', label: t.nav.inspiration, icon: Sparkles },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  const secondaryNav: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'memories', label: t.nav.memories, icon: BookHeart },
    { id: 'reminders', label: t.nav.reminders, icon: Bell },
    { id: 'stats', label: t.nav.stats, icon: BarChart3 },
  ];

  const isNavActive = (id: AppView) =>
    view === id || (id === 'people' && view === 'person-detail');

  return (
    <div className="min-h-screen bg-[#F8F7F3] dark:bg-[#0B141F] text-[#101D2C] dark:text-[#F4F2EC] flex">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-[#0F1C2A] border-r border-[#101D2C]/8 dark:border-white/8 px-5 py-7 z-30">
        <button
          type="button"
          onClick={() => setView('dashboard')}
          className="text-left px-2 mb-10"
        >
          <MemorAnLogo size={32} />
        </button>

        <nav aria-label="Navigation principale" className="flex-1 space-y-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
                    : 'text-[#5F6873] dark:text-[#A9B2BE] hover:bg-[#F8F7F3] dark:hover:bg-white/6 hover:text-[#101D2C] dark:hover:text-[#F4F2EC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-6 pb-2 px-3.5">
            <p className="text-[11px] font-medium text-[#8C929B]">
              {lang === 'en' ? 'Memory spaces' : 'Espaces mémoire'}
            </p>
          </div>

          {secondaryNav.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#F3E9D2] dark:bg-[#D8B66C]/20 text-[#101D2C] dark:text-[#F3E9D2]'
                    : 'text-[#5F6873] dark:text-[#A9B2BE] hover:bg-[#F8F7F3] dark:hover:bg-white/6 hover:text-[#101D2C] dark:hover:text-[#F4F2EC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-5 border-t border-[#101D2C]/8 dark:border-white/8 space-y-3 px-2">
          <PWAInstallButton language={lang} variant="sidebar" />
          <p className="text-xs italic font-display text-[#8C929B] leading-snug">{t.tagline}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Mobile Top Header (52px) */}
        <header className="lg:hidden sticky top-0 z-30 h-[52px] px-5 bg-[#F8F7F3]/90 dark:bg-[#0B141F]/90 backdrop-blur-md border-b border-[#101D2C]/8 dark:border-white/8 flex items-center justify-between">
          <button type="button" onClick={() => setView('dashboard')}>
            <MemorAnLogo size={26} />
          </button>
          <div className="flex items-center gap-1">
            <PWAInstallButton language={lang} variant="compact" />
            <button
              type="button"
              onClick={() => setView('reminders')}
              aria-label={t.nav.reminders}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EFECE4] dark:hover:bg-white/10"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10 pb-24 lg:pb-12">
          <Suspense
            fallback={
              <div className="py-20 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border-2 border-[#D8B66C] border-t-transparent animate-spin" />
              </div>
            }
          >
          {view === 'dashboard' && (
            <DashboardView
              profile={profile}
              people={people}
              memories={memories}
              reminders={reminders}
              now={now}
              language={lang}
              hasDemoData={hasDemoData}
              onAddPerson={() => {
                setEditingPerson(null);
                setPersonDefaultDate(null);
                setPersonModalOpen(true);
              }}
              onOpenPerson={(id) => {
                setSelectedPersonId(id);
                setView('person-detail');
              }}
              onPrepareMessage={(id) => {
                setInspirationPersonId(id);
                setView('inspiration');
              }}
              onNavigateMemories={() => {
                setMemoryDefaultDate(undefined);
                setMemoryDefaultPerson(undefined);
                setView('memories');
              }}
              onNavigateReminders={() => {
                setReminderDefaultDate(undefined);
                setReminderDefaultPerson(undefined);
                setView('reminders');
              }}
              onNavigateCalendar={() => setView('calendar')}
              onToggleReminder={handleToggleReminder}
              onRequestRemoveDemo={handleRemoveDemoData}
            />
          )}

          {view === 'people' && (
            <PeopleView
              people={people}
              profile={profile}
              now={now}
              language={lang}
              hasDemoData={hasDemoData}
              onAddPerson={() => {
                setEditingPerson(null);
                setPersonDefaultDate(null);
                setPersonModalOpen(true);
              }}
              onOpenPerson={(id) => {
                setSelectedPersonId(id);
                setView('person-detail');
              }}
              onPrepareMessage={(id) => {
                setInspirationPersonId(id);
                setView('inspiration');
              }}
              onRequestRemoveDemo={handleRemoveDemoData}
            />
          )}

          {view === 'person-detail' && selectedPerson && (
            <PersonDetailView
              person={selectedPerson}
              profile={profile}
              memories={memories}
              reminders={reminders}
              celebrations={celebrations}
              now={now}
              language={lang}
              onBack={() => setView('people')}
              onEdit={() => {
                setEditingPerson(selectedPerson);
                setPersonDefaultDate(null);
                setPersonModalOpen(true);
              }}
              onDelete={() =>
                setConfirmState({
                  open: true,
                  title: lang === 'en' ? 'Delete this person?' : 'Supprimer cette fiche ?',
                  description: `${getPersonFullName(selectedPerson)} ${lang === 'en' ? 'will be removed from memorAn.' : 'sera retiré(e) de memorAn.'}`,
                  confirmLabel: t.common.delete,
                  destructive: true,
                  onConfirm: async () => {
                    setConfirmState((s) => ({ ...s, open: false }));
                    await handleDeletePerson(selectedPerson.id);
                  },
                })
              }
              onPrepareMessage={() => {
                setInspirationPersonId(selectedPerson.id);
                setView('inspiration');
              }}
              onOpenCardStudio={() =>
                setCardModalState({
                  open: true,
                  personName: getPersonFullName(selectedPerson),
                  dateLabel: formatBirthdayDate(selectedPerson.birthMonth, selectedPerson.birthDay, null, 'long', lang),
                  message: '',
                })
              }
              onAddMemoryForPerson={() => {
                setMemoryDefaultPerson(selectedPerson.id);
                setMemoryDefaultDate(undefined);
                setView('memories');
              }}
              onAddReminderForPerson={() => {
                setReminderDefaultPerson(selectedPerson.id);
                setReminderDefaultDate(undefined);
                setView('reminders');
              }}
              onLogCelebration={() => {
                setCelModalPerson(selectedPerson);
                setCelMessage('');
                setCelChannel(selectedPerson.commPreference);
              }}
            />
          )}

          {view === 'calendar' && (
            <CalendarView
              people={people}
              memories={memories}
              reminders={reminders}
              now={now}
              language={lang}
              onOpenPerson={(id) => {
                setSelectedPersonId(id);
                setView('person-detail');
              }}
              onAddPersonOnDate={(month, day) => {
                setEditingPerson(null);
                setPersonDefaultDate({ month, day });
                setPersonModalOpen(true);
              }}
              onAddMemoryOnDate={(iso) => {
                setMemoryDefaultDate(iso);
                setMemoryDefaultPerson(undefined);
                setView('memories');
              }}
              onAddReminderOnDate={(iso) => {
                setReminderDefaultDate(iso);
                setReminderDefaultPerson(undefined);
                setView('reminders');
              }}
            />
          )}

          {view === 'inspiration' && (
            <InspirationView
              key={inspirationPersonId || 'default'}
              people={people}
              initialPersonId={inspirationPersonId}
              drafts={wishes}
              language={lang}
              ownerId={ownerId}
              now={now}
              onSaveDraft={handleSaveWishDraft}
              onDeleteDraft={handleDeleteWishDraft}
              onIncrementGenerated={() =>
                handleUpdateProfile({ messagesGeneratedCount: (profile.messagesGeneratedCount || 0) + 1 })
              }
              onOpenCardStudio={(personName, message, dateLabel) =>
                setCardModalState({ open: true, personName, message, dateLabel })
              }
              onLogSentCelebration={handleAddCelebration}
            />
          )}

          {view === 'memories' && (
            <MemoriesView
              memories={memories}
              people={people}
              profile={profile}
              ownerId={ownerId}
              language={lang}
              defaultDate={memoryDefaultDate}
              defaultPersonId={memoryDefaultPerson}
              onSaveMemory={handleSaveMemory}
              onDeleteMemory={handleDeleteMemory}
              onAddCategory={(cat) =>
                handleUpdateProfile({
                  customMemoryCategories: [...profile.customMemoryCategories, cat].slice(0, 20),
                })
              }
            />
          )}

          {view === 'reminders' && (
            <RemindersView
              reminders={reminders}
              people={people}
              profile={profile}
              ownerId={ownerId}
              now={now}
              language={lang}
              defaultDate={reminderDefaultDate}
              defaultPersonId={reminderDefaultPerson}
              onSaveReminder={handleSaveReminder}
              onToggleReminder={handleToggleReminder}
              onDeleteReminder={handleDeleteReminder}
            />
          )}

          {view === 'stats' && (
            <StatsView
              profile={profile}
              people={people}
              memories={memories}
              reminders={reminders}
              celebrations={celebrations}
              now={now}
              language={lang}
            />
          )}

          {view === 'profile' && (
            <ProfileSettingsView
              profile={profile}
              userEmail={user?.email}
              isDemoSession={!user}
              people={people}
              memories={memories}
              reminders={reminders}
              celebrations={celebrations}
              onUpdateProfile={handleUpdateProfile}
              onImportBackup={handleImportBackup}
              onRequestDeleteAll={handleDeleteAllData}
              onRequestRemoveDemo={handleRemoveDemoData}
              onSignOut={handleSignOut}
              onSignInGoogle={handleSignInGoogle}
              onNavigateStats={() => setView('stats')}
              onNavigateMemories={() => setView('memories')}
              onNavigateReminders={() => setView('reminders')}
              onPinEnabled={() => setPinUnlocked(true)}
              onLockNow={() => setPinUnlocked(false)}
            />
          )}
          </Suspense>
        </main>

        {/* Mobile Fixed Bottom Tab Bar (64px) — combined sticky = 116px < 15% of 844px */}
        <nav
          aria-label="Navigation mobile"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 dark:bg-[#0F1C2A]/95 backdrop-blur-md border-t border-[#101D2C]/8 dark:border-white/10 grid grid-cols-5 items-center"
        >
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors ${
                  active ? 'text-[#101D2C] dark:text-[#D8B66C]' : 'text-[#8C929B]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium mt-0.5 leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Add / Edit Person Modal */}
      {personModalOpen && (
        <Suspense fallback={null}>
          <PersonFormModal
            open={personModalOpen}
            initialPerson={editingPerson}
            defaultDate={personDefaultDate}
            ownerId={ownerId}
            language={lang}
            onSave={handleSavePerson}
            onClose={() => {
              setPersonModalOpen(false);
              setEditingPerson(null);
              setPersonDefaultDate(null);
            }}
          />
        </Suspense>
      )}

      {/* Birthday Card Studio Modal */}
      {cardModalState.open && (
        <Suspense fallback={null}>
          <CardModal
            open={cardModalState.open}
            personName={cardModalState.personName}
            dateLabel={cardModalState.dateLabel}
            initialMessage={cardModalState.message}
            senderName={profile.displayName}
            language={lang}
            onClose={() => setCardModalState((s) => ({ ...s, open: false }))}
          />
        </Suspense>
      )}

      {/* Log Celebration Modal */}
      {celModalPerson && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D2C]/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#132234] rounded-3xl max-w-md w-full p-6 border border-[#101D2C]/10 dark:border-white/10 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">
                {lang === 'en' ? 'Log celebrated birthday' : 'Enregistrer une célébration'}
              </h2>
              <button type="button" onClick={() => setCelModalPerson(null)} aria-label="Fermer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#8C929B]">
              {getPersonFullName(celModalPerson)} · {now.getFullYear()}
            </p>
            <div>
              <label htmlFor="cel-msg" className="block text-xs font-medium mb-1.5">
                {lang === 'en' ? 'Message sent' : 'Message envoyé ou attention offerte'}
              </label>
              <textarea
                id="cel-msg"
                rows={4}
                value={celMessage}
                onChange={(e) => setCelMessage(e.target.value)}
                placeholder={lang === 'en' ? 'Write what you actually sent...' : 'Notez le mot réellement envoyé...'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm resize-none"
              />
            </div>
            <div>
              <label htmlFor="cel-via" className="block text-xs font-medium mb-1.5">
                {lang === 'en' ? 'Channel' : 'Canal'}
              </label>
              <select
                id="cel-via"
                value={celChannel}
                onChange={(e) => setCelChannel(e.target.value as CommPreference)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F3] dark:bg-[#0E1A28] border border-[#101D2C]/12 dark:border-white/12 text-sm"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="sms">SMS</option>
                <option value="appel">Appel</option>
                <option value="email">E-mail</option>
                <option value="carte">Carte</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCelModalPerson(null)}
                className="px-4 py-2 rounded-xl bg-[#EFECE4] dark:bg-white/10 text-xs font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await handleAddCelebration({
                    id: `cel-${Date.now()}`,
                    ownerId,
                    personId: celModalPerson.id,
                    personName: getPersonFullName(celModalPerson),
                    year: now.getFullYear(),
                    message: celMessage.trim() || (lang === 'en' ? 'Celebrated!' : 'Anniversaire célébré !'),
                    category: 'Anniversaire',
                    tone: 'Personnel',
                    sentVia: celChannel,
                    isDemo: false,
                  });
                  setCelModalPerson(null);
                }}
                className="px-5 py-2 rounded-xl bg-[#4F8A6B] text-white text-xs font-medium"
              >
                {t.common.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        cancelLabel={t.common.cancel}
        destructive={confirmState.destructive}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />

      {/* Offline Status Notice */}
      <OfflineIndicator language={lang} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MemorAnShell />
    </ErrorBoundary>
  );
}
