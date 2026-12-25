import type { CountdownInfo, DateFormat, Language, Person, RemindersConfig } from '../types';

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function resolveBirthdayInYear(month: number, day: number, year: number): Date {
  // Handle Feb 29 gracefully on non-leap years by celebrating on Feb 28
  if (month === 2 && day === 29 && !isLeapYear(year)) {
    return new Date(year, 1, 28, 0, 0, 0, 0);
  }
  const maxDaysInMonth = new Date(year, month, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), maxDaysInMonth);
  return new Date(year, month - 1, safeDay, 0, 0, 0, 0);
}

export function getNextBirthdayDate(month: number, day: number, now: Date): Date {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const thisYearDate = resolveBirthdayInYear(month, day, now.getFullYear());
  if (thisYearDate.getTime() === todayStart.getTime()) {
    return thisYearDate;
  }
  if (thisYearDate.getTime() > todayStart.getTime()) {
    return thisYearDate;
  }
  return resolveBirthdayInYear(month, day, now.getFullYear() + 1);
}

export function calculateCountdown(
  month: number,
  day: number,
  birthYear: number | null | undefined,
  now: Date = new Date()
): CountdownInfo {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const nextDate = getNextBirthdayDate(month, day, now);
  const isToday = nextDate.getTime() === todayStart.getTime();

  const msDiff = Math.max(0, nextDate.getTime() - now.getTime());
  const daysRemaining = isToday
    ? 0
    : Math.round((nextDate.getTime() - todayStart.getTime()) / 86400000);

  const totalSeconds = Math.floor(msDiff / 1000);
  const displayDays = isToday ? 0 : Math.floor(totalSeconds / 86400);
  const hoursRemaining = isToday ? 0 : Math.floor((totalSeconds % 86400) / 3600);
  const minutesRemaining = isToday ? 0 : Math.floor((totalSeconds % 3600) / 60);
  const secondsRemaining = isToday ? 0 : totalSeconds % 60;

  const ageTurning =
    typeof birthYear === 'number' && birthYear >= 1900 && birthYear <= nextDate.getFullYear()
      ? nextDate.getFullYear() - birthYear
      : null;

  let statusMessageFr = `Dans ${daysRemaining} jours`;
  let statusMessageEn = `In ${daysRemaining} days`;

  if (isToday) {
    statusMessageFr = "C'est son anniversaire aujourd'hui !";
    statusMessageEn = "Today is their birthday!";
  } else if (daysRemaining === 1) {
    statusMessageFr = "Plus qu'un jour !";
    statusMessageEn = 'Just one day left!';
  } else if (daysRemaining <= 7) {
    statusMessageFr = 'Son anniversaire approche !';
    statusMessageEn = 'Their birthday is right around the corner!';
  } else if (daysRemaining <= 30) {
    statusMessageFr = 'Préparez-vous à célébrer cette personne.';
    statusMessageEn = 'Get ready to celebrate this person.';
  }

  return {
    nextDate,
    daysRemaining: isToday ? 0 : Math.max(daysRemaining, displayDays),
    hoursRemaining,
    minutesRemaining,
    secondsRemaining,
    isToday,
    ageTurning,
    statusMessageFr,
    statusMessageEn,
    isAnticipationWindow: daysRemaining <= 7,
  };
}

export function getDaysUntilDate(isoDate: string, now: Date = new Date()): number {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 9999;
  const target = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  return Math.round((target.getTime() - todayStart.getTime()) / 86400000);
}

export function formatBirthdayDate(
  month: number,
  day: number,
  birthYear?: number | null,
  format: DateFormat = 'long',
  lang: Language = 'fr'
): string {
  const sampleYear = birthYear && birthYear >= 1900 ? birthYear : 2024;
  const dateObj = resolveBirthdayInYear(month, day, sampleYear);
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');

  if (format === 'dd/mm/yyyy') {
    return birthYear ? `${dd}/${mm}/${birthYear}` : `${dd}/${mm}`;
  }
  if (format === 'yyyy-mm-dd') {
    return birthYear ? `${birthYear}-${mm}-${dd}` : `${mm}-${dd}`;
  }

  const locale = lang === 'en' ? 'en-US' : 'fr-FR';
  const formatted = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
  }).format(dateObj);
  return birthYear ? `${formatted} ${birthYear}` : formatted;
}

export function formatFullDate(isoDate: string, lang: Language = 'fr', format: DateFormat = 'long'): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return isoDate;
  const [y, m, d] = parts;
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');

  if (format === 'dd/mm/yyyy') return `${dd}/${mm}/${y}`;
  if (format === 'yyyy-mm-dd') return isoDate;

  const locale = lang === 'en' ? 'en-US' : 'fr-FR';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(y, m - 1, d));
}

export function formatTodayLabel(now: Date = new Date(), lang: Language = 'fr'): string {
  const locale = lang === 'en' ? 'en-US' : 'fr-FR';
  const raw = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function getMonthNames(lang: Language = 'fr'): string[] {
  const locale = lang === 'en' ? 'en-US' : 'fr-FR';
  return Array.from({ length: 12 }, (_, idx) => {
    const label = new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, idx, 15));
    return label.charAt(0).toUpperCase() + label.slice(1);
  });
}

export function shouldTriggerReminder(daysRemaining: number, reminders: RemindersConfig): 30 | 7 | 3 | 1 | 0 | null {
  if (daysRemaining === 0 && reminders.d0) return 0;
  if (daysRemaining === 1 && reminders.d1) return 1;
  if (daysRemaining === 3 && reminders.d3) return 3;
  if (daysRemaining === 7 && reminders.d7) return 7;
  if (daysRemaining === 30 && reminders.d30) return 30;
  return null;
}

export function getPersonFullName(person: Pick<Person, 'firstName' | 'lastName'>): string {
  return [person.firstName, person.lastName].filter(Boolean).join(' ').trim();
}

export function getInitials(firstName: string, lastName: string = ''): string {
  const a = firstName.trim().charAt(0).toUpperCase();
  const b = lastName.trim().charAt(0).toUpperCase();
  return (a + b) || 'M';
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildIcsContent(people: Person[], year: number = new Date().getFullYear()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//memorAn//Anniversaires//FR',
    'CALSCALE:GREGORIAN',
  ];

  for (const person of people) {
    const nextDate = resolveBirthdayInYear(person.birthMonth, person.birthDay, year);
    const yyyy = String(nextDate.getFullYear());
    const mm = String(nextDate.getMonth() + 1).padStart(2, '0');
    const dd = String(nextDate.getDate()).padStart(2, '0');
    const fullName = getPersonFullName(person);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:memoran-${person.id}@memoran.app`);
    lines.push(`DTSTART;VALUE=DATE:${yyyy}${mm}${dd}`);
    lines.push(`RRULE:FREQ=YEARLY`);
    lines.push(`SUMMARY:Anniversaire de ${fullName}`);
    if (person.relation) {
      lines.push(`DESCRIPTION:${person.relation}${person.notes ? ' — ' + person.notes.replace(/\n/g, ' ') : ''}`);
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function hashPinSimple(pin: string): string {
  // Deterministic lightweight hash for local privacy PIN lock
  let hash = 5381;
  const salted = `memorAn_pin_v1:${pin}`;
  for (let i = 0; i < salted.length; i += 1) {
    hash = ((hash << 5) + hash + salted.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
