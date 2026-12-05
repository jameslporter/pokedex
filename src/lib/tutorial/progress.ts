import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useSyncExternalStore } from 'react';

// Which tutorial lessons the player has finished, saved on the device
// (localStorage on web). Same tiny-store pattern as favorites.
const KEY = 'pokedex.tutorial.completed';

const EMPTY: string[] = [];
let completed: string[] = EMPTY;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function parseCompleted(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function ensureLoaded(): Promise<void> {
  loading ??= AsyncStorage.getItem(KEY)
    .then(parseCompleted)
    .catch((e) => {
      console.warn('Could not read tutorial progress', e);
      return [];
    })
    .then((stored) => {
      // Keep anything finished before storage answered.
      completed = [...new Set([...stored, ...completed])];
      emit();
    });
  return loading;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void ensureLoaded();
  return () => {
    listeners.delete(listener);
  };
}

async function save() {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(completed));
  } catch (e) {
    console.warn('Could not save tutorial progress', e);
  }
}

export async function markLessonComplete(id: string) {
  await ensureLoaded();
  if (completed.includes(id)) return;
  completed = [...completed, id];
  emit();
  await save();
}

export async function resetTutorial() {
  await ensureLoaded();
  completed = EMPTY;
  emit();
  await save();
}

export function useCompletedLessons(): string[] {
  return useSyncExternalStore(subscribe, () => completed, () => EMPTY);
}

export function useIsLessonComplete(id: string): boolean {
  const getSnapshot = useCallback(() => completed.includes(id), [id]);
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
