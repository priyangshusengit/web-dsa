const PROGRESS_KEY = 'codelearn-progress-v1';

export interface LearningProgress {
  completedIds: string[];
  lastViewedId: string | null;
  notifyIds: string[];
  streakDays: number;
  lastActiveDate: string | null;
}

const DEFAULT_PROGRESS: LearningProgress = {
  completedIds: [],
  lastViewedId: null,
  notifyIds: [],
  streakDays: 0,
  lastActiveDate: null,
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function loadProgress(): LearningProgress {
  try {
    const raw = window.localStorage?.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      lastViewedId: typeof parsed.lastViewedId === 'string' ? parsed.lastViewedId : null,
      notifyIds: Array.isArray(parsed.notifyIds) ? parsed.notifyIds : [],
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(next: LearningProgress): LearningProgress {
  try {
    window.localStorage?.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  return next;
}

export function recordLessonVisit(lessonId: string): LearningProgress {
  const current = loadProgress();
  const today = todayKey();
  let nextStreak = current.streakDays;
  if (!current.lastActiveDate) {
    nextStreak = 1;
  } else if (current.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    nextStreak = current.lastActiveDate === yesterday ? current.streakDays + 1 : 1;
  }
  return saveProgress({
    ...current,
    lastViewedId: lessonId,
    streakDays: nextStreak,
    lastActiveDate: today,
  });
}

export function toggleLessonCompleted(lessonId: string): LearningProgress {
  const current = loadProgress();
  const exists = current.completedIds.includes(lessonId);
  const completedIds = exists
    ? current.completedIds.filter((id) => id !== lessonId)
    : [...current.completedIds, lessonId];
  return saveProgress({ ...current, completedIds });
}

export function toggleLessonNotify(lessonId: string): LearningProgress {
  const current = loadProgress();
  const exists = current.notifyIds.includes(lessonId);
  const notifyIds = exists
    ? current.notifyIds.filter((id) => id !== lessonId)
    : [...current.notifyIds, lessonId];
  return saveProgress({ ...current, notifyIds });
}
