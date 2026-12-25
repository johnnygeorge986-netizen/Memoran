import {
  DEFAULT_MEMORY_CATEGORIES,
  DEFAULT_REMINDERS,
  type Celebration,
  type Memory,
  type Person,
  type Reminder,
  type UserProfile,
  type WishDraft,
} from '../types';

function addDays(base: Date, delta: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + delta);
  return d;
}

function toIsoDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const DEMO_HERO_IMAGE = '/src/assets/images/memoran_welcome_hero_1798198872556.jpg';
export const DEMO_MAMAN_IMAGE = '/src/assets/images/avatar_maman_1798198872425.jpg';
export const DEMO_FRIEND_IMAGE = '/src/assets/images/avatar_friend_1798198871785.jpg';
export const DEMO_MEMORY_IMAGE = '/src/assets/images/memory_family_dinner_1798198874599.jpg';

export function createDefaultProfile(ownerId: string, displayName = 'Clara'): UserProfile {
  return {
    ownerId,
    displayName,
    language: 'fr',
    theme: 'light',
    dateFormat: 'long',
    reminderHour: '08:30',
    notifications: { ...DEFAULT_REMINDERS },
    pinHash: '',
    plan: 'free',
    messagesGeneratedCount: 0,
    customMemoryCategories: [...DEFAULT_MEMORY_CATEGORIES],
  };
}

export function buildDemoSeedData(ownerId: string, now: Date = new Date()): {
  people: Person[];
  memories: Memory[];
  reminders: Reminder[];
  celebrations: Celebration[];
  wishes: WishDraft[];
} {
  const dIn5 = addDays(now, 5);
  const dToday = now;
  const dIn1 = addDays(now, 1);
  const dIn14 = addDays(now, 14);
  const dIn28 = addDays(now, 28);
  const dIn45 = addDays(now, 45);
  const dIn72 = addDays(now, 72);

  const people: Person[] = [
    {
      id: 'demo-maman',
      ownerId,
      firstName: 'Hélène',
      lastName: 'Moreau (Maman)',
      birthDay: dIn5.getDate(),
      birthMonth: dIn5.getMonth() + 1,
      birthYear: 1966,
      relation: 'Maman',
      group: 'famille',
      gender: 'femme',
      phone: '+33612457890',
      email: 'helene.moreau@exemple.fr',
      commPreference: 'whatsapp',
      notes: 'Adore les roses blanches, les romans historiques et le thé au jasmin.',
      photoUrl: DEMO_MAMAN_IMAGE,
      reminders: { ...DEFAULT_REMINDERS },
      isDemo: true,
    },
    {
      id: 'demo-thomas',
      ownerId,
      firstName: 'Thomas',
      lastName: 'Bernard',
      birthDay: dIn1.getDate(),
      birthMonth: dIn1.getMonth() + 1,
      birthYear: 1994,
      relation: 'Meilleur ami',
      group: 'amis',
      gender: 'homme',
      phone: '+33698765432',
      email: 'thomas.b@exemple.fr',
      commPreference: 'whatsapp',
      notes: 'Passionné de photographie argentique et de montagne. A prévu un voyage au Japon.',
      photoUrl: DEMO_FRIEND_IMAGE,
      reminders: { ...DEFAULT_REMINDERS },
      isDemo: true,
    },
    {
      id: 'demo-papa',
      ownerId,
      firstName: 'Laurent',
      lastName: 'Moreau (Papa)',
      birthDay: dToday.getDate(),
      birthMonth: dToday.getMonth() + 1,
      birthYear: 1963,
      relation: 'Papa',
      group: 'famille',
      gender: 'homme',
      phone: '+33611223344',
      email: 'laurent.moreau@exemple.fr',
      commPreference: 'appel',
      notes: 'Apprécie surtout un long appel le matin et les histoires de famille.',
      photoUrl: '',
      reminders: { ...DEFAULT_REMINDERS },
      isDemo: true,
    },
    {
      id: 'demo-nadia',
      ownerId,
      firstName: 'Nadia',
      lastName: 'Benali',
      birthDay: dIn14.getDate(),
      birthMonth: dIn14.getMonth() + 1,
      birthYear: 1991,
      relation: 'Compagne',
      group: 'amour',
      gender: 'femme',
      phone: '+33655443322',
      email: 'nadia.benali@exemple.fr',
      commPreference: 'carte',
      notes: 'Aime les lettres manuscrites et les escapades au bord de la mer.',
      photoUrl: '',
      reminders: { ...DEFAULT_REMINDERS },
      isDemo: true,
    },
    {
      id: 'demo-marc',
      ownerId,
      firstName: 'Marc',
      lastName: 'Lefèvre',
      birthDay: dIn28.getDate(),
      birthMonth: dIn28.getMonth() + 1,
      birthYear: 1985,
      relation: 'Mentor professionnel',
      group: 'collegues',
      gender: 'homme',
      phone: '+33677889900',
      email: 'm.lefevre@exemple.fr',
      commPreference: 'email',
      notes: 'Toujours de bon conseil pour la stratégie et les grands projets.',
      photoUrl: '',
      reminders: { d30: true, d7: true, d3: false, d1: true, d0: true },
      isDemo: true,
    },
    {
      id: 'demo-salome',
      ownerId,
      firstName: 'Salomé',
      lastName: 'Kouyaté',
      birthDay: dIn45.getDate(),
      birthMonth: dIn45.getMonth() + 1,
      birthYear: 1998,
      relation: 'Cousine',
      group: 'famille',
      gender: 'femme',
      phone: '+33644332211',
      email: '',
      commPreference: 'sms',
      notes: 'Termine son master d’architecture cette année.',
      photoUrl: '',
      reminders: { ...DEFAULT_REMINDERS },
      isDemo: true,
    },
    {
      id: 'demo-david',
      ownerId,
      firstName: 'David',
      lastName: 'Rousseau',
      birthDay: dIn72.getDate(),
      birthMonth: dIn72.getMonth() + 1,
      birthYear: null,
      relation: 'Voisin & ami',
      group: 'connaissances',
      gender: 'homme',
      phone: '+33622113344',
      email: '',
      commPreference: 'sms',
      notes: 'Année de naissance inconnue — passionné de jardinage.',
      photoUrl: '',
      reminders: { d30: false, d7: true, d3: false, d1: true, d0: true },
      isDemo: true,
    },
  ];

  const memories: Memory[] = [
    {
      id: 'demo-mem-1',
      ownerId,
      title: 'Dîner de famille pour les 60 ans de Maman',
      date: toIsoDate(new Date(now.getFullYear() - 1, Math.max(0, now.getMonth() - 1), 14)),
      category: 'Famille',
      description: 'Toute la famille réunie autour d’une grande table à la bougie. Des rires, des discours touchants et une soirée gravée pour toujours.',
      personId: 'demo-maman',
      photoUrl: DEMO_MEMORY_IMAGE,
      isDemo: true,
    },
    {
      id: 'demo-mem-2',
      ownerId,
      title: 'Première rencontre avec Nadia',
      date: `${now.getFullYear() - 3}-05-18`,
      category: 'Rencontre',
      description: 'Un café prolongé dans une petite librairie de Lyon qui a changé le cours de nos vies.',
      personId: 'demo-nadia',
      photoUrl: '',
      isDemo: true,
    },
    {
      id: 'demo-mem-3',
      ownerId,
      title: 'Remise de diplôme de Thomas',
      date: `${now.getFullYear() - 2}-07-04`,
      category: 'Diplôme',
      description: 'Tellement fier de voir des années d’efforts couronnées avec succès.',
      personId: 'demo-thomas',
      photoUrl: '',
      isDemo: true,
    },
  ];

  const reminders: Reminder[] = [
    {
      id: 'demo-rem-1',
      ownerId,
      title: 'Soutenance de mémoire de Salomé',
      date: toIsoDate(addDays(now, 3)),
      personId: 'demo-salome',
      notes: 'Lui envoyer un mot d’encouragement le matin avant son passage.',
      completed: false,
      isDemo: true,
    },
    {
      id: 'demo-rem-2',
      ownerId,
      title: 'Premier jour au nouveau poste de Thomas',
      date: toIsoDate(addDays(now, 9)),
      personId: 'demo-thomas',
      notes: 'Lui demander comment s’est passée sa première semaine.',
      completed: false,
      isDemo: true,
    },
    {
      id: 'demo-rem-3',
      ownerId,
      title: 'Entretien important de Nadia',
      date: toIsoDate(addDays(now, 1)),
      personId: 'demo-nadia',
      notes: 'Préparer son petit déjeuner préféré et lui souhaiter pleine sérénité.',
      completed: false,
      isDemo: true,
    },
  ];

  const celebrations: Celebration[] = [
    {
      id: 'demo-cel-1',
      ownerId,
      personId: 'demo-maman',
      personName: 'Hélène Moreau (Maman)',
      year: now.getFullYear() - 1,
      message: 'Joyeux anniversaire maman ! Merci pour ta douceur infinie, tes prières et tout l’amour dont tu entoures notre famille.',
      category: 'Bénédiction divine',
      tone: 'Chaleureux',
      sentVia: 'whatsapp',
      isDemo: true,
    },
    {
      id: 'demo-cel-2',
      ownerId,
      personId: 'demo-thomas',
      personName: 'Thomas Bernard',
      year: now.getFullYear() - 1,
      message: 'Bon anniversaire mon ami ! Que cette nouvelle année t’ouvre des horizons superbes et garde intacte notre complicité.',
      category: 'Amitié',
      tone: 'Joyeux',
      sentVia: 'whatsapp',
      isDemo: true,
    },
  ];

  return {
    people,
    memories,
    reminders,
    celebrations,
    wishes: [],
  };
}
