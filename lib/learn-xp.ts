'use client';

import { LearnProgress } from './types';

const PROGRESS_KEY = 'ielts_learn_progress';
const PROFILE_KEY = 'ielts_user_profile';
const REG_USER_KEY = 'registered_user';

export function readStoredUserSafe(): any | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY) || localStorage.getItem(REG_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function readLocalProgressSafe(fallbackUserId = 'user-default'): LearnProgress {
  if (typeof window === 'undefined') {
    return {
      userId: fallbackUserId,
      completedLessons: {},
      xp: 0,
      lastActiveDate: new Date().toISOString(),
    };
  }

  let localProg: any = null;
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) localProg = JSON.parse(raw);
  } catch {}

  const user = readStoredUserSafe();
  const userId = localProg?.userId || user?.id || fallbackUserId;
  const bestXp = Math.max(0, Number(localProg?.xp || 0), Number(user?.xp || 0));

  return {
    userId,
    completedLessons: { ...(localProg?.completedLessons || {}) },
    xp: bestXp,
    lastActiveDate: localProg?.lastActiveDate || new Date().toISOString(),
  };
}

export function mergeAndSaveProgress(
  serverProgress?: Partial<LearnProgress> | null,
  fallbackUserId = 'user-default'
): LearnProgress {
  const local = readLocalProgressSafe(fallbackUserId);
  const mergedXp = Math.max(0, local.xp || 0, Number(serverProgress?.xp || 0));
  const merged: LearnProgress = {
    userId: local.userId || serverProgress?.userId || fallbackUserId,
    completedLessons: {
      ...(local.completedLessons || {}),
      ...(serverProgress?.completedLessons || {}),
    },
    xp: mergedXp,
    lastActiveDate: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(merged));
      const profRaw = localStorage.getItem(PROFILE_KEY);
      if (profRaw) {
        const prof = JSON.parse(profRaw);
        if ((prof.xp || 0) !== mergedXp) {
          prof.xp = mergedXp;
          localStorage.setItem(PROFILE_KEY, JSON.stringify(prof));
          window.dispatchEvent(new Event('ielts_auth_changed'));
        }
      }
    } catch {}
  }

  return merged;
}

/**
 * Atomically awards deltaXp onto the highest known XP (local progress + user profile)
 * and persists everywhere so XP never resets or gets overwritten.
 */
export function awardLearnXp(
  deltaXp: number,
  lessonPatch?: Record<string, { stars: number; completedAt: string }>,
  fallbackUserId = 'user-default'
): LearnProgress {
  const current = readLocalProgressSafe(fallbackUserId);
  const nextXp = Math.max(0, current.xp + Math.max(0, Math.round(deltaXp)));
  const updated: LearnProgress = {
    userId: current.userId,
    completedLessons: {
      ...(current.completedLessons || {}),
      ...(lessonPatch || {}),
    },
    xp: nextXp,
    lastActiveDate: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
      const profRaw = localStorage.getItem(PROFILE_KEY);
      if (profRaw) {
        const prof = JSON.parse(profRaw);
        prof.xp = nextXp;
        localStorage.setItem(PROFILE_KEY, JSON.stringify(prof));
        window.dispatchEvent(new Event('ielts_auth_changed'));
      }
    } catch {}
  }

  return updated;
}

export function spendLearnXp(cost: number, fallbackUserId = 'user-default'): { ok: boolean; xp: number } {
  const current = readLocalProgressSafe(fallbackUserId);
  if (current.xp < cost) {
    return { ok: false, xp: current.xp };
  }
  const nextXp = current.xp - cost;
  const updated: LearnProgress = {
    ...current,
    xp: nextXp,
    lastActiveDate: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
      const profRaw = localStorage.getItem(PROFILE_KEY);
      if (profRaw) {
        const prof = JSON.parse(profRaw);
        prof.xp = nextXp;
        localStorage.setItem(PROFILE_KEY, JSON.stringify(prof));
        window.dispatchEvent(new Event('ielts_auth_changed'));
      }
    } catch {}
  }
  return { ok: true, xp: nextXp };
}
