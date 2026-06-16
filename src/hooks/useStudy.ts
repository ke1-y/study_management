import { useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useStore } from '../stores/useStore';
import { calculateSM2, isDue, sortByPriority } from '../lib/spaced-repetition';
import type { Card, StudyQuality, StudyResult, StudySessionState } from '../types';

const initialState: StudySessionState = {
  sessionId: null,
  deck: null,
  cards: [],
  currentIndex: 0,
  isFlipped: false,
  results: [],
  isComplete: false,
  startTime: null,
  variationMode: false,
  cardVariations: {},
};

export function useStudy() {
  const { user } = useStore();
  const [sessionState, setSessionState] = useState<StudySessionState>(initialState);
  const startTimeRef = useRef<Date | null>(null);
  const cardStartTimeRef = useRef<Date>(new Date());

  const startSession = useCallback(
    async (
      deckId: string,
      cards: Card[],
      mode: 'flashcard' | 'review' = 'flashcard',
      variations: Record<string, string> = {}
    ) => {
      if (!user || cards.length === 0) return;

      // Filter due cards for review mode
      const sessionCards =
        mode === 'review'
          ? sortByPriority(cards.filter((c) => isDue(c.progress)))
          : cards;

      if (sessionCards.length === 0) return;

      // Create session record
      const { data: session, error } = await supabase
        .from('study_sessions')
        .insert({
          user_id: user.id,
          deck_id: deckId,
          mode,
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating session:', error);
        return;
      }

      startTimeRef.current = new Date();
      cardStartTimeRef.current = new Date();

      const deck = await supabase
        .from('decks')
        .select('*')
        .eq('id', deckId)
        .single()
        .then((r) => r.data);

      setSessionState({
        sessionId: session.id,
        deck,
        cards: sessionCards,
        currentIndex: 0,
        isFlipped: false,
        results: [],
        isComplete: false,
        startTime: startTimeRef.current,
        variationMode: Object.keys(variations).length > 0,
        cardVariations: variations,
      });
    },
    [user]
  );

  const flipCard = useCallback(() => {
    setSessionState((prev) => ({ ...prev, isFlipped: !prev.isFlipped }));
  }, []);

  const rateCard = useCallback(
    async (quality: StudyQuality) => {
      if (!user || !sessionState.sessionId) return;

      const currentCard = sessionState.cards[sessionState.currentIndex];
      if (!currentCard) return;

      const timeSpent = (new Date().getTime() - cardStartTimeRef.current.getTime()) / 1000;

      // Calculate SM-2 result
      const sm2Result = calculateSM2(quality, currentCard.progress || undefined);

      // Update card progress in DB (upsert)
      await supabase.from('card_progress').upsert({
        user_id: user.id,
        card_id: currentCard.id,
        easiness_factor: sm2Result.easiness_factor,
        interval_days: sm2Result.interval_days,
        repetitions: sm2Result.repetitions,
        next_review: sm2Result.next_review.toISOString(),
        last_quality: quality,
        updated_at: new Date().toISOString(),
      });

      // Save study record
      await supabase.from('study_records').insert({
        session_id: sessionState.sessionId,
        user_id: user.id,
        card_id: currentCard.id,
        quality,
        studied_at: new Date().toISOString(),
      });

      const result: StudyResult = {
        card: currentCard,
        quality,
        timeSpent,
      };

      const newResults = [...sessionState.results, result];
      const isLastCard = sessionState.currentIndex >= sessionState.cards.length - 1;

      if (isLastCard) {
        // Complete the session
        const totalDuration = startTimeRef.current
          ? Math.round((new Date().getTime() - startTimeRef.current.getTime()) / 1000)
          : 0;

        const correctCount = newResults.filter((r) => r.quality >= 3).length;

        await supabase
          .from('study_sessions')
          .update({
            ended_at: new Date().toISOString(),
            cards_studied: newResults.length,
            correct_count: correctCount,
            duration_seconds: totalDuration,
          })
          .eq('id', sessionState.sessionId);

        // Update profile streak
        await updateStreak();

        setSessionState((prev) => ({
          ...prev,
          results: newResults,
          isComplete: true,
        }));
      } else {
        cardStartTimeRef.current = new Date();
        setSessionState((prev) => ({
          ...prev,
          currentIndex: prev.currentIndex + 1,
          isFlipped: false,
          results: newResults,
        }));
      }
    },
    [user, sessionState]
  );

  async function updateStreak() {
    if (!user) return;

    const today = new Date().toDateString();
    const { data: profile } = await supabase
      .from('profiles')
      .select('streak_days, last_study_date')
      .eq('id', user.id)
      .single();

    if (!profile) return;

    const lastStudy = profile.last_study_date
      ? new Date(profile.last_study_date).toDateString()
      : null;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let newStreak = profile.streak_days || 0;

    if (lastStudy === today) {
      // Already studied today, no change
    } else if (lastStudy === yesterday.toDateString()) {
      // Studied yesterday, increment streak
      newStreak += 1;
    } else if (lastStudy !== today) {
      // Missed days, reset streak
      newStreak = 1;
    }

    await supabase
      .from('profiles')
      .update({
        streak_days: newStreak,
        last_study_date: new Date().toISOString().split('T')[0],
      })
      .eq('id', user.id);
  }

  const resetSession = useCallback(() => {
    setSessionState(initialState);
  }, []);

  return {
    sessionState,
    startSession,
    flipCard,
    rateCard,
    resetSession,
  };
}
