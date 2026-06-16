// ============================================
// Core Types
// ============================================

export interface Profile {
  id: string;
  username: string | null;
  avatar_url: string | null;
  streak_days: number;
  last_study_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Deck {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  color: string;
  emoji: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  card_count?: number;
  due_count?: number;
}

export interface Card {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  hint: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
  progress?: CardProgress;
}

export interface CardProgress {
  id: string;
  user_id: string;
  card_id: string;
  easiness_factor: number;
  interval_days: number;
  repetitions: number;
  next_review: string;
  last_quality: number | null;
  updated_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  deck_id: string;
  mode: 'flashcard' | 'review';
  started_at: string;
  ended_at: string | null;
  cards_studied: number;
  correct_count: number;
  duration_seconds: number | null;
}

export interface StudyRecord {
  id: string;
  session_id: string | null;
  user_id: string;
  card_id: string;
  quality: number; // 0-5
  studied_at: string;
}

// ============================================
// SM-2 Algorithm Types
// ============================================
export interface SM2Result {
  easiness_factor: number;
  interval_days: number;
  repetitions: number;
  next_review: Date;
}

// Quality ratings for SM-2
export type StudyQuality = 0 | 1 | 2 | 3 | 4 | 5;

export const QUALITY_LABELS: Record<StudyQuality, { label: string; color: string; emoji: string }> = {
  0: { label: '全く分からない', color: 'bg-red-500', emoji: '😵' },
  1: { label: '難しかった', color: 'bg-orange-500', emoji: '😰' },
  2: { label: 'うろ覚え', color: 'bg-yellow-500', emoji: '😕' },
  3: { label: '思い出せた', color: 'bg-lime-500', emoji: '🙂' },
  4: { label: '簡単だった', color: 'bg-green-500', emoji: '😊' },
  5: { label: '完璧！', color: 'bg-emerald-600', emoji: '🎯' },
};

// ============================================
// Study Session State
// ============================================
export interface StudySessionState {
  sessionId: string | null;
  deck: Deck | null;
  cards: Card[];
  currentIndex: number;
  isFlipped: boolean;
  results: StudyResult[];
  isComplete: boolean;
  startTime: Date | null;
  variationMode: boolean;
  cardVariations: Record<string, string>; // card.id -> varied front text
}

export interface StudyResult {
  card: Card;
  quality: StudyQuality;
  timeSpent: number;
}

// ============================================
// Dashboard Stats
// ============================================
export interface DashboardStats {
  totalCards: number;
  dueCards: number;
  studiedToday: number;
  currentStreak: number;
  totalDecks: number;
  weeklyProgress: DayProgress[];
}

export interface DayProgress {
  date: string;
  count: number;
}

// ============================================
// AI Optimization Types
// ============================================
export interface AIOptimizationResult {
  suggestions: CardOptimizationSuggestion[];
  summary: string;
}

export interface CardOptimizationSuggestion {
  card_id: string;
  current_ef: number;
  suggested_ef: number;
  reason: string;
}
