import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isLeapYear,
  resolveBirthdayInYear,
  calculateCountdown,
  getDaysUntilDate,
  shouldTriggerReminder,
  buildIcsContent,
  sanitizePhoneForWhatsApp,
  hashPinSimple,
} from './countdown';
import { DEFAULT_REMINDERS } from '../types';

test('leap year detection handles century rules accurately', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2026), false);
  assert.equal(isLeapYear(1900), false);
  assert.equal(isLeapYear(2000), true);
});

test('Feb 29 resolves to Feb 28 on non-leap years and Feb 29 on leap years', () => {
  const nonLeap = resolveBirthdayInYear(2, 29, 2026);
  assert.equal(nonLeap.getMonth(), 1);
  assert.equal(nonLeap.getDate(), 28);

  const leap = resolveBirthdayInYear(2, 29, 2028);
  assert.equal(leap.getMonth(), 1);
  assert.equal(leap.getDate(), 29);
});

test('countdown handles birthday today, 1 day left, and year rollover', () => {
  const now = new Date(2026, 11, 25, 10, 30, 0); // Dec 25, 2026 10:30

  const today = calculateCountdown(12, 25, 1986, now);
  assert.equal(today.isToday, true);
  assert.equal(today.daysRemaining, 0);
  assert.equal(today.ageTurning, 40);
  assert.equal(today.statusMessageFr, "C'est son anniversaire aujourd'hui !");

  const tomorrow = calculateCountdown(12, 26, 1995, now);
  assert.equal(tomorrow.isToday, false);
  assert.equal(tomorrow.daysRemaining, 1);
  assert.equal(tomorrow.statusMessageFr, "Plus qu'un jour !");
  assert.equal(tomorrow.isAnticipationWindow, true);

  const newYearRoll = calculateCountdown(1, 2, 1990, now);
  assert.equal(newYearRoll.daysRemaining, 8);
  assert.equal(newYearRoll.nextDate.getFullYear(), 2027);
  assert.equal(newYearRoll.ageTurning, 37);
});

test('countdown handles missing birth year gracefully', () => {
  const now = new Date(2026, 11, 25, 8, 0, 0);
  const info = calculateCountdown(12, 30, null, now);
  assert.equal(info.daysRemaining, 5);
  assert.equal(info.ageTurning, null);
  assert.equal(info.statusMessageFr, 'Son anniversaire approche !');
});

test('shouldTriggerReminder respects enabled reminder offsets', () => {
  assert.equal(shouldTriggerReminder(30, DEFAULT_REMINDERS), 30);
  assert.equal(shouldTriggerReminder(7, DEFAULT_REMINDERS), 7);
  assert.equal(shouldTriggerReminder(3, DEFAULT_REMINDERS), 3);
  assert.equal(shouldTriggerReminder(1, DEFAULT_REMINDERS), 1);
  assert.equal(shouldTriggerReminder(0, DEFAULT_REMINDERS), 0);
  assert.equal(shouldTriggerReminder(12, DEFAULT_REMINDERS), null);
  assert.equal(shouldTriggerReminder(7, { ...DEFAULT_REMINDERS, d7: false }), null);
});

test('getDaysUntilDate computes signed day offsets accurately', () => {
  const now = new Date(2026, 11, 25, 14, 0, 0);
  assert.equal(getDaysUntilDate('2026-12-25', now), 0);
  assert.equal(getDaysUntilDate('2026-12-28', now), 3);
  assert.equal(getDaysUntilDate('2026-12-20', now), -5);
});

test('sanitizePhoneForWhatsApp strips formatting characters', () => {
  assert.equal(sanitizePhoneForWhatsApp('+33 6 12-34-56-78'), '33612345678');
});

test('buildIcsContent emits valid VCALENDAR and RRULE', () => {
  const ics = buildIcsContent(
    [
      {
        id: 'p1',
        ownerId: 'u1',
        firstName: 'Marie',
        lastName: 'Dupont',
        birthDay: 15,
        birthMonth: 12,
        birthYear: 1966,
        relation: 'Maman',
        group: 'famille',
        gender: 'femme',
        phone: '+33600000000',
        email: '',
        commPreference: 'whatsapp',
        notes: 'Aime les fleurs',
        photoUrl: '',
        reminders: DEFAULT_REMINDERS,
        isDemo: true,
      },
    ],
    2026
  );
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /DTSTART;VALUE=DATE:20261215/);
  assert.match(ics, /SUMMARY:Anniversaire de Marie Dupont/);
  assert.match(ics, /RRULE:FREQ=YEARLY/);
});

test('hashPinSimple produces deterministic hashes', () => {
  assert.equal(hashPinSimple('1234'), hashPinSimple('1234'));
  assert.notEqual(hashPinSimple('1234'), hashPinSimple('4321'));
});
