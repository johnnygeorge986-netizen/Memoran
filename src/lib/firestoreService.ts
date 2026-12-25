import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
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

function cleanString(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.slice(0, maxLen) : '';
}

function safeId(id: string): string {
  const sanitized = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return sanitized || `item-${Date.now()}`;
}

export async function ensureUserProfile(uid: string, displayName: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        displayName: cleanString(displayName || 'Ami', 120) || 'Ami',
        language: 'fr',
        theme: 'light',
        dateFormat: 'long',
        reminderHour: '08:30',
        notifications: { ...DEFAULT_REMINDERS },
        pinHash: '',
        plan: 'free',
        messagesGeneratedCount: 0,
        customMemoryCategories: [...DEFAULT_MEMORY_CATEGORIES],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  patch: Partial<Pick<UserProfile, 'displayName' | 'language' | 'theme' | 'dateFormat' | 'reminderHour' | 'notifications' | 'pinHash' | 'messagesGeneratedCount' | 'customMemoryCategories'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const safePatch: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.displayName !== undefined) safePatch.displayName = cleanString(patch.displayName, 120) || 'Ami';
    if (patch.language !== undefined) safePatch.language = patch.language;
    if (patch.theme !== undefined) safePatch.theme = patch.theme;
    if (patch.dateFormat !== undefined) safePatch.dateFormat = patch.dateFormat;
    if (patch.reminderHour !== undefined) safePatch.reminderHour = cleanString(patch.reminderHour, 5);
    if (patch.notifications !== undefined) safePatch.notifications = patch.notifications;
    if (patch.pinHash !== undefined) safePatch.pinHash = cleanString(patch.pinHash, 128);
    if (patch.messagesGeneratedCount !== undefined) {
      safePatch.messagesGeneratedCount = Math.max(0, Math.min(1000000, Math.floor(patch.messagesGeneratedCount)));
    }
    if (patch.customMemoryCategories !== undefined) {
      safePatch.customMemoryCategories = patch.customMemoryCategories
        .map((c) => cleanString(c.trim(), 60))
        .filter(Boolean)
        .slice(0, 20);
    }
    await updateDoc(doc(db, 'users', uid), safePatch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function savePersonToFirestore(uid: string, person: Person, isNew: boolean): Promise<void> {
  const id = safeId(person.id);
  const path = `users/${uid}/people/${id}`;
  try {
    const ref = doc(db, 'users', uid, 'people', id);
    const payload = {
      firstName: cleanString(person.firstName.trim(), 80),
      lastName: cleanString(person.lastName.trim(), 80),
      birthDay: Math.min(31, Math.max(1, Math.floor(person.birthDay))),
      birthMonth: Math.min(12, Math.max(1, Math.floor(person.birthMonth))),
      birthYear:
        person.birthYear && person.birthYear >= 1900 && person.birthYear <= 2030
          ? Math.floor(person.birthYear)
          : null,
      relation: cleanString(person.relation.trim(), 80),
      group: person.group,
      gender: person.gender,
      phone: cleanString(person.phone.trim(), 40),
      email: cleanString(person.email.trim(), 160),
      commPreference: person.commPreference,
      notes: cleanString(person.notes, 1500),
      photoUrl: cleanString(person.photoUrl, 200000),
      reminders: person.reminders,
      isDemo: Boolean(person.isDemo),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePersonFromFirestore(uid: string, personId: string): Promise<void> {
  const id = safeId(personId);
  const path = `users/${uid}/people/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'people', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveMemoryToFirestore(uid: string, memory: Memory, isNew: boolean): Promise<void> {
  const id = safeId(memory.id);
  const path = `users/${uid}/memories/${id}`;
  try {
    const ref = doc(db, 'users', uid, 'memories', id);
    const payload = {
      title: cleanString(memory.title.trim(), 160),
      date: cleanString(memory.date, 10),
      category: cleanString(memory.category.trim(), 60) || 'Famille',
      description: cleanString(memory.description, 2000),
      personId: cleanString(memory.personId, 128),
      photoUrl: cleanString(memory.photoUrl, 200000),
      isDemo: Boolean(memory.isDemo),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteMemoryFromFirestore(uid: string, memoryId: string): Promise<void> {
  const id = safeId(memoryId);
  const path = `users/${uid}/memories/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'memories', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveReminderToFirestore(uid: string, reminder: Reminder, isNew: boolean): Promise<void> {
  const id = safeId(reminder.id);
  const path = `users/${uid}/reminders/${id}`;
  try {
    const ref = doc(db, 'users', uid, 'reminders', id);
    const payload = {
      title: cleanString(reminder.title.trim(), 160),
      date: cleanString(reminder.date, 10),
      personId: cleanString(reminder.personId, 128),
      notes: cleanString(reminder.notes, 1000),
      completed: Boolean(reminder.completed),
      isDemo: Boolean(reminder.isDemo),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteReminderFromFirestore(uid: string, reminderId: string): Promise<void> {
  const id = safeId(reminderId);
  const path = `users/${uid}/reminders/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reminders', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function addCelebrationToFirestore(uid: string, cel: Celebration): Promise<void> {
  const id = safeId(cel.id);
  const path = `users/${uid}/celebrations/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'celebrations', id), {
      ownerId: uid,
      personId: cleanString(cel.personId, 128),
      personName: cleanString(cel.personName, 160),
      year: Math.min(2100, Math.max(1950, Math.floor(cel.year))),
      message: cleanString(cel.message, 2000),
      category: cleanString(cel.category, 60),
      tone: cleanString(cel.tone, 60),
      sentVia: cel.sentVia,
      isDemo: Boolean(cel.isDemo),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCelebrationFromFirestore(uid: string, celId: string): Promise<void> {
  const id = safeId(celId);
  const path = `users/${uid}/celebrations/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'celebrations', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function addWishDraftToFirestore(uid: string, wish: WishDraft): Promise<void> {
  const id = safeId(wish.id);
  const path = `users/${uid}/wishes/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'wishes', id), {
      ownerId: uid,
      personId: cleanString(wish.personId, 128),
      personName: cleanString(wish.personName, 160),
      category: cleanString(wish.category, 60),
      tone: cleanString(wish.tone, 60),
      length: wish.length,
      text: cleanString(wish.text, 2500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteWishDraftFromFirestore(uid: string, wishId: string): Promise<void> {
  const id = safeId(wishId);
  const path = `users/${uid}/wishes/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishes', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function seedDemoRecordsToFirestore(
  uid: string,
  data: {
    people: Person[];
    memories: Memory[];
    reminders: Reminder[];
    celebrations: Celebration[];
  }
): Promise<void> {
  const path = `users/${uid}/batch-seed`;
  try {
    const batch = writeBatch(db);
    for (const p of data.people) {
      batch.set(doc(db, 'users', uid, 'people', safeId(p.id)), {
        ownerId: uid,
        firstName: cleanString(p.firstName, 80),
        lastName: cleanString(p.lastName, 80),
        birthDay: p.birthDay,
        birthMonth: p.birthMonth,
        birthYear: p.birthYear ?? null,
        relation: cleanString(p.relation, 80),
        group: p.group,
        gender: p.gender,
        phone: cleanString(p.phone, 40),
        email: cleanString(p.email, 160),
        commPreference: p.commPreference,
        notes: cleanString(p.notes, 1500),
        photoUrl: cleanString(p.photoUrl, 200000),
        reminders: p.reminders,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const m of data.memories) {
      batch.set(doc(db, 'users', uid, 'memories', safeId(m.id)), {
        ownerId: uid,
        title: cleanString(m.title, 160),
        date: m.date,
        category: cleanString(m.category, 60),
        description: cleanString(m.description, 2000),
        personId: cleanString(m.personId, 128),
        photoUrl: cleanString(m.photoUrl, 200000),
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const r of data.reminders) {
      batch.set(doc(db, 'users', uid, 'reminders', safeId(r.id)), {
        ownerId: uid,
        title: cleanString(r.title, 160),
        date: r.date,
        personId: cleanString(r.personId, 128),
        notes: cleanString(r.notes, 1000),
        completed: r.completed,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const c of data.celebrations) {
      batch.set(doc(db, 'users', uid, 'celebrations', safeId(c.id)), {
        ownerId: uid,
        personId: cleanString(c.personId, 128),
        personName: cleanString(c.personName, 160),
        year: c.year,
        message: cleanString(c.message, 2000),
        category: cleanString(c.category, 60),
        tone: cleanString(c.tone, 60),
        sentVia: c.sentVia,
        isDemo: true,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteManyFromFirestore(
  uid: string,
  items: { sub: 'people' | 'memories' | 'reminders' | 'celebrations' | 'wishes'; id: string }[]
): Promise<void> {
  if (items.length === 0) return;
  const path = `users/${uid}/batch-delete`;
  try {
    const batch = writeBatch(db);
    for (const item of items.slice(0, 450)) {
      batch.delete(doc(db, 'users', uid, item.sub, safeId(item.id)));
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
