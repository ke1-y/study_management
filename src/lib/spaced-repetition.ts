import type { SM2Result, StudyQuality, CardProgress } from '../types';

/**
 * SM-2 Spaced Repetition Algorithm
 * Based on SuperMemo SM-2 algorithm
 *
 * Quality ratings:
 * 5 - Perfect response
 * 4 - Correct response after a hesitation
 * 3 - Correct response recalled with serious difficulty
 * 2 - Incorrect response; where the correct one seemed easy to recall
 * 1 - Incorrect response; the correct one remembered
 * 0 - Complete blackout
 */
export function calculateSM2(
  quality: StudyQuality,
  currentProgress?: Partial<CardProgress>
): SM2Result {
  const currentEF = currentProgress?.easiness_factor ?? 2.5;
  const currentInterval = currentProgress?.interval_days ?? 1;
  const currentRepetitions = currentProgress?.repetitions ?? 0;

  // Calculate new Easiness Factor
  let newEF = currentEF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  newEF = Math.max(1.3, Math.min(4.0, newEF)); // clamp between 1.3 and 4.0

  let newInterval: number;
  let newRepetitions: number;

  if (quality < 3) {
    // Incorrect answer: reset
    newInterval = 1;
    newRepetitions = 0;
  } else {
    // Correct answer: calculate next interval
    newRepetitions = currentRepetitions + 1;
    if (newRepetitions === 1) {
      newInterval = 1;
    } else if (newRepetitions === 2) {
      newInterval = 6;
    } else {
      newInterval = Math.round(currentInterval * newEF);
    }
  }

  // Calculate next review date
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + newInterval);
  nextReview.setHours(0, 0, 0, 0); // Start of day

  return {
    easiness_factor: newEF,
    interval_days: newInterval,
    repetitions: newRepetitions,
    next_review: nextReview,
  };
}

/**
 * Check if a card is due for review
 */
export function isDue(progress?: CardProgress | null): boolean {
  if (!progress) return true; // Never studied
  const now = new Date();
  const nextReview = new Date(progress.next_review);
  return nextReview <= now;
}

/**
 * Get urgency level of a card
 */
export function getUrgencyLevel(progress?: CardProgress | null): 'new' | 'overdue' | 'due' | 'upcoming' {
  if (!progress || progress.repetitions === 0) return 'new';
  const now = new Date();
  const nextReview = new Date(progress.next_review);
  const diffDays = (now.getTime() - nextReview.getTime()) / (1000 * 60 * 60 * 24);

  if (diffDays > 1) return 'overdue';
  if (diffDays >= 0) return 'due';
  return 'upcoming';
}

/**
 * Get retention estimate based on time since last review
 */
export function getRetentionEstimate(progress?: CardProgress | null): number {
  if (!progress || progress.repetitions === 0) return 0;

  const now = new Date();
  const lastReview = new Date(progress.updated_at);
  const intervalMs = progress.interval_days * 24 * 60 * 60 * 1000;
  const elapsedMs = now.getTime() - lastReview.getTime();

  // Exponential decay model: R = e^(-t/S)
  // S = stability (interval in days)
  const t = elapsedMs / (24 * 60 * 60 * 1000); // days elapsed
  const s = progress.interval_days;
  const retention = Math.exp(-t / s) * 100;

  return Math.max(0, Math.min(100, retention));
}

/**
 * Get label for interval
 */
export function getIntervalLabel(days: number): string {
  if (days === 0) return '今日';
  if (days === 1) return '明日';
  if (days < 7) return `${days}日後`;
  if (days < 30) return `${Math.round(days / 7)}週間後`;
  if (days < 365) return `${Math.round(days / 30)}ヶ月後`;
  return `${Math.round(days / 365)}年後`;
}

/**
 * Sort cards by priority (overdue first, then by urgency)
 */
export function sortByPriority<T extends { progress?: CardProgress | null }>(cards: T[]): T[] {
  return [...cards].sort((a, b) => {
    const aNext = a.progress ? new Date(a.progress.next_review).getTime() : 0;
    const bNext = b.progress ? new Date(b.progress.next_review).getTime() : 0;
    return aNext - bNext;
  });
}
