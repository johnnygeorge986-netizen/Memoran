import type { Language } from '../types';

export interface Translations {
  tagline: string;
  nav: {
    home: string;
    people: string;
    calendar: string;
    inspiration: string;
    profile: string;
    memories: string;
    reminders: string;
    stats: string;
  };
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  welcome: {
    heroTitle: string;
    heroSubtitle: string;
    signInGoogle: string;
    exploreDemo: string;
    privacyNote: string;
  };
  dashboard: {
    morningDigest: string;
    totalPeople: string;
    today: string;
    thisWeek: string;
    thisMonth: string;
    memoriesCount: string;
    dontForgetHero: string;
    prepareMessage: string;
    upcomingTitle: string;
    remindersDueTitle: string;
    anticipationLabel: string;
    noUpcoming: string;
    addFirstPerson: string;
    demoNotice: string;
    removeDemo: string;
  };
  people: {
    title: string;
    subtitle: string;
    addPerson: string;
    searchPlaceholder: string;
    allGroups: string;
    sortNext: string;
    sortName: string;
    sortGroup: string;
    emptyTitle: string;
    emptyHint: string;
    turningAge: string;
  };
  common: {
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    close: string;
    copy: string;
    copied: string;
    add: string;
    search: string;
    back: string;
    demoTag: string;
    confirmDelete: string;
  };
}

const FR: Translations = {
  tagline: 'Les dates passent. Les souvenirs restent.',
  nav: {
    home: 'Accueil',
    people: 'Personnes',
    calendar: 'Calendrier',
    inspiration: 'Inspiration',
    profile: 'Profil',
    memories: 'Nos souvenirs',
    reminders: 'Ne pas oublier',
    stats: 'Statistiques',
  },
  greetingMorning: 'Bonjour',
  greetingAfternoon: 'Bon après-midi',
  greetingEvening: 'Bonsoir',
  welcome: {
    heroTitle: 'Ne manquez plus jamais les dates qui font battre vos liens.',
    heroSubtitle:
      'memorAn réunit les anniversaires, vos souvenirs précieux, vos rappels délicats et un studio de messages personnalisés dans un seul écrin intemporel.',
    signInGoogle: 'Se connecter avec Google',
    exploreDemo: 'Explorer avec des données de démo',
    privacyNote: 'Vos contacts et vos souvenirs restent strictement privés.',
  },
  dashboard: {
    morningDigest: 'Récapitulatif du matin',
    totalPeople: 'Personnes enregistrées',
    today: "Aujourd'hui",
    thisWeek: 'Cette semaine',
    thisMonth: 'Ce mois-ci',
    memoriesCount: 'Souvenirs gardés',
    dontForgetHero: 'À ne surtout pas oublier',
    prepareMessage: 'Préparer un message',
    upcomingTitle: 'Prochains anniversaires',
    remindersDueTitle: 'Ne pas oublier prochainement',
    anticipationLabel: 'Mode Anticipation · J-7',
    noUpcoming: 'Aucune date enregistrée pour le moment.',
    addFirstPerson: 'Ajouter une première personne',
    demoNotice: 'Mode démonstration actif — ces exemples peuvent être supprimés en un clic.',
    removeDemo: 'Supprimer la démo',
  },
  people: {
    title: 'Mes personnes',
    subtitle: 'Famille, amis, collègues et toutes les personnes qui comptent.',
    addPerson: 'Ajouter une personne',
    searchPlaceholder: 'Rechercher un nom, une relation ou une note...',
    allGroups: 'Tous',
    sortNext: 'Prochain anniversaire',
    sortName: 'Nom (A–Z)',
    sortGroup: 'Groupe',
    emptyTitle: 'Aucune personne trouvée',
    emptyHint: 'Essayez un autre filtre ou ajoutez un nouveau proche.',
    turningAge: 'ans',
  },
  common: {
    save: 'Enregistrer',
    cancel: 'Annuler',
    edit: 'Modifier',
    delete: 'Supprimer',
    close: 'Fermer',
    copy: 'Copier',
    copied: 'Copié',
    add: 'Ajouter',
    search: 'Rechercher',
    back: 'Retour',
    demoTag: 'Démo',
    confirmDelete: 'Confirmer la suppression',
  },
};

const EN: Translations = {
  tagline: 'Dates pass. Memories stay.',
  nav: {
    home: 'Home',
    people: 'People',
    calendar: 'Calendar',
    inspiration: 'Inspiration',
    profile: 'Profile',
    memories: 'Our memories',
    reminders: 'Do not forget',
    stats: 'Statistics',
  },
  greetingMorning: 'Good morning',
  greetingAfternoon: 'Good afternoon',
  greetingEvening: 'Good evening',
  welcome: {
    heroTitle: 'Never miss the dates that keep your closest bonds alive.',
    heroSubtitle:
      'memorAn brings birthdays, cherished memories, thoughtful reminders, and a personalized wish studio together in one timeless space.',
    signInGoogle: 'Sign in with Google',
    exploreDemo: 'Explore with demo data',
    privacyNote: 'Your contacts and memories remain strictly private.',
  },
  dashboard: {
    morningDigest: 'Morning digest',
    totalPeople: 'Saved people',
    today: 'Today',
    thisWeek: 'This week',
    thisMonth: 'This month',
    memoriesCount: 'Saved memories',
    dontForgetHero: 'Do not miss this',
    prepareMessage: 'Prepare a message',
    upcomingTitle: 'Upcoming birthdays',
    remindersDueTitle: 'Upcoming reminders',
    anticipationLabel: 'Anticipation Mode · D-7',
    noUpcoming: 'No dates saved yet.',
    addFirstPerson: 'Add your first person',
    demoNotice: 'Demo mode is active — sample entries can be cleared in one click.',
    removeDemo: 'Remove demo data',
  },
  people: {
    title: 'My people',
    subtitle: 'Family, friends, colleagues, and everyone who matters.',
    addPerson: 'Add a person',
    searchPlaceholder: 'Search name, relationship, or note...',
    allGroups: 'All',
    sortNext: 'Next birthday',
    sortName: 'Name (A–Z)',
    sortGroup: 'Group',
    emptyTitle: 'No people found',
    emptyHint: 'Try another filter or add a new loved one.',
    turningAge: 'years old',
  },
  common: {
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    close: 'Close',
    copy: 'Copy',
    copied: 'Copied',
    add: 'Add',
    search: 'Search',
    back: 'Back',
    demoTag: 'Demo',
    confirmDelete: 'Confirm deletion',
  },
};

export function getTranslations(lang: Language): Translations {
  return lang === 'en' ? EN : FR;
}

export function getTimeGreeting(lang: Language, now: Date = new Date()): string {
  const t = getTranslations(lang);
  const hour = now.getHours();
  if (hour < 12) return t.greetingMorning;
  if (hour < 18) return t.greetingAfternoon;
  return t.greetingEvening;
}
