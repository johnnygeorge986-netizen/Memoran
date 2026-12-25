export type Language = 'fr' | 'en';
export type ThemeMode = 'light' | 'dark';
export type DateFormat = 'long' | 'dd/mm/yyyy' | 'yyyy-mm-dd';
export type GroupType = 'famille' | 'amis' | 'collegues' | 'amour' | 'connaissances' | 'autres';
export type GenderType = '' | 'femme' | 'homme' | 'autre';
export type CommPreference = 'whatsapp' | 'sms' | 'appel' | 'email' | 'carte';
export type WishLength = 'court' | 'moyen' | 'long';
export type PlanType = 'free' | 'premium';

export type AppView =
  | 'welcome'
  | 'dashboard'
  | 'people'
  | 'person-detail'
  | 'calendar'
  | 'inspiration'
  | 'memories'
  | 'reminders'
  | 'stats'
  | 'profile';

export interface RemindersConfig {
  d30: boolean;
  d7: boolean;
  d3: boolean;
  d1: boolean;
  d0: boolean;
}

export interface UserProfile {
  ownerId: string;
  displayName: string;
  language: Language;
  theme: ThemeMode;
  dateFormat: DateFormat;
  reminderHour: string;
  notifications: RemindersConfig;
  pinHash?: string;
  plan: PlanType;
  messagesGeneratedCount: number;
  customMemoryCategories: string[];
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Person {
  id: string;
  ownerId: string;
  firstName: string;
  lastName: string;
  birthDay: number;
  birthMonth: number;
  birthYear?: number | null;
  relation: string;
  group: GroupType;
  gender: GenderType;
  phone: string;
  email: string;
  commPreference: CommPreference;
  notes: string;
  photoUrl: string;
  reminders: RemindersConfig;
  isDemo: boolean;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Memory {
  id: string;
  ownerId: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: string;
  description: string;
  personId: string;
  photoUrl: string;
  isDemo: boolean;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Reminder {
  id: string;
  ownerId: string;
  title: string;
  date: string; // YYYY-MM-DD
  personId: string;
  notes: string;
  completed: boolean;
  isDemo: boolean;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Celebration {
  id: string;
  ownerId: string;
  personId: string;
  personName: string;
  year: number;
  message: string;
  category: string;
  tone: string;
  sentVia: CommPreference | 'autre';
  isDemo: boolean;
  createdAt?: string | number | Date;
}

export interface WishDraft {
  id: string;
  ownerId: string;
  personId: string;
  personName: string;
  category: string;
  tone: string;
  length: WishLength;
  text: string;
  createdAt?: string | number | Date;
}

export interface CountdownInfo {
  nextDate: Date;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  secondsRemaining: number;
  isToday: boolean;
  ageTurning: number | null;
  statusMessageFr: string;
  statusMessageEn: string;
  isAnticipationWindow: boolean;
}

export const DEFAULT_REMINDERS: RemindersConfig = {
  d30: true,
  d7: true,
  d3: true,
  d1: true,
  d0: true,
};

export const GROUP_LABELS_FR: Record<GroupType, string> = {
  famille: 'Famille',
  amis: 'Amis',
  collegues: 'Collègues',
  amour: 'Amour',
  connaissances: 'Connaissances',
  autres: 'Autres',
};

export const GROUP_LABELS_EN: Record<GroupType, string> = {
  famille: 'Family',
  amis: 'Friends',
  collegues: 'Colleagues',
  amour: 'Love',
  connaissances: 'Acquaintances',
  autres: 'Others',
};

export const COMM_LABELS: Record<CommPreference, string> = {
  whatsapp: 'WhatsApp',
  sms: 'SMS',
  appel: 'Appel',
  email: 'E-mail',
  carte: 'Carte',
};

export const DEFAULT_MEMORY_CATEGORIES = [
  'Rencontre',
  'Mariage',
  'Baptême',
  'Diplôme',
  'Naissance',
  'Famille',
  'Voyage',
  'Étape importante',
];

export const WISH_CATEGORIES = [
  {
    id: 'benediction',
    labelFr: 'Bénédiction divine',
    labelEn: 'Divine blessing',
    subThemes: ['Protection divine', 'Grâce', 'Paix', 'Santé', 'Longévité', 'Faveur divine'],
  },
  {
    id: 'motivation',
    labelFr: 'Motivation',
    labelEn: 'Motivation',
    subThemes: ['Courage', 'Détermination', 'Persévérance', 'Dépassement de soi', "Confiance en l'avenir"],
  },
  {
    id: 'reussite',
    labelFr: 'Réussite et succès',
    labelEn: 'Success & achievement',
    subThemes: ['Réussite professionnelle', 'Réussite académique', 'Prospérité', 'Opportunités', 'Accomplissement des projets'],
  },
  {
    id: 'amour',
    labelFr: 'Amour et affection',
    labelEn: 'Love & affection',
    subThemes: ['Tendresse', 'Reconnaissance', 'Attachement', 'Gratitude'],
  },
  {
    id: 'amitie',
    labelFr: 'Amitié',
    labelEn: 'Friendship',
    subThemes: ['Fidélité', 'Complicité', 'Souvenirs partagés', 'Reconnaissance'],
  },
  {
    id: 'elegant',
    labelFr: 'Élégant et professionnel',
    labelEn: 'Elegant & professional',
    subThemes: ['Respect', 'Distinction', 'Collaborations', 'Bienveillance'],
  },
  {
    id: 'court',
    labelFr: 'Court pour WhatsApp / SMS',
    labelEn: 'Short for WhatsApp / SMS',
    subThemes: ['Joyeux & simple', 'Chaleureux', 'Poétique', 'Direct'],
  },
];

export const WISH_TONES = [
  { id: 'chaleureux', labelFr: 'Chaleureux', labelEn: 'Warm' },
  { id: 'poetique', labelFr: 'Poétique', labelEn: 'Poetic' },
  { id: 'spirituel', labelFr: 'Spirituel', labelEn: 'Spiritual' },
  { id: 'sobre', labelFr: 'Sobre & élégant', labelEn: 'Refined' },
  { id: 'joyeux', labelFr: 'Joyeux', labelEn: 'Joyful' },
  { id: 'inspirant', labelFr: 'Inspirant', labelEn: 'Inspiring' },
];
