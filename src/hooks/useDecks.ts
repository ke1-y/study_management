import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useStore } from '../stores/useStore';
import type { Deck, Card, CardProgress, DashboardStats } from '../types';
import { isDue } from '../lib/spaced-repetition';

export function useDecks() {
  const { user, decks, setDecks, updateDeck, removeDeck, setCards, cardsCache, setStats } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDecks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    try {
      const { data: deckData, error: deckError } = await supabase
        .from('decks')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (deckError) throw deckError;

      // Fetch card counts and due counts
      const decksWithCounts = await Promise.all(
        (deckData || []).map(async (deck) => {
          const { count: cardCount } = await supabase
            .from('cards')
            .select('*', { count: 'exact', head: true })
            .eq('deck_id', deck.id);

          // Fetch due cards count
          const { data: progressData } = await supabase
            .from('card_progress')
            .select('next_review')
            .eq('user_id', user.id)
            .in(
              'card_id',
              (
                await supabase
                  .from('cards')
                  .select('id')
                  .eq('deck_id', deck.id)
              ).data?.map((c) => c.id) || []
            );

          const dueCount = (progressData || []).filter((p) =>
            isDue({ next_review: p.next_review } as CardProgress)
          ).length;

          const newCardCount = (cardCount || 0) - (progressData?.length || 0);

          return {
            ...deck,
            card_count: cardCount || 0,
            due_count: Math.max(0, dueCount + newCardCount),
          } as Deck;
        })
      );

      setDecks(decksWithCounts);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'デッキの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createDeck = useCallback(
    async (deckData: { title: string; description?: string; color?: string; emoji?: string }) => {
      if (!user) return { error: new Error('Not authenticated') };

      const { data, error } = await supabase
        .from('decks')
        .insert({
          user_id: user.id,
          title: deckData.title,
          description: deckData.description || null,
          color: deckData.color || '#6366f1',
          emoji: deckData.emoji || '📚',
        })
        .select()
        .single();

      if (!error && data) {
        setDecks([{ ...data, card_count: 0, due_count: 0 } as Deck, ...decks]);
      }

      return { data, error };
    },
    [user, decks]
  );

  const updateDeckData = useCallback(
    async (deckId: string, updates: Partial<Deck>) => {
      const { data, error } = await supabase
        .from('decks')
        .update(updates)
        .eq('id', deckId)
        .select()
        .single();

      if (!error && data) {
        const currentDeck = decks.find((d) => d.id === deckId);
        updateDeck({ ...data, card_count: currentDeck?.card_count, due_count: currentDeck?.due_count } as Deck);
      }

      return { data, error };
    },
    [decks]
  );

  const deleteDeck = useCallback(async (deckId: string) => {
    const { error } = await supabase.from('decks').delete().eq('id', deckId);
    if (!error) {
      removeDeck(deckId);
    }
    return { error };
  }, []);

  const fetchCards = useCallback(
    async (deckId: string): Promise<Card[]> => {
      if (!user) return [];

      // Check cache
      const cached = cardsCache.get(deckId);
      if (cached) return cached;

      const { data: cardData, error: cardError } = await supabase
        .from('cards')
        .select('*')
        .eq('deck_id', deckId)
        .order('created_at', { ascending: true });

      if (cardError) {
        console.error('Error fetching cards:', cardError);
        return [];
      }

      // Fetch progress for all cards
      const cardIds = (cardData || []).map((c) => c.id);
      const { data: progressData } = await supabase
        .from('card_progress')
        .select('*')
        .eq('user_id', user.id)
        .in('card_id', cardIds);

      const progressMap = new Map(
        (progressData || []).map((p) => [p.card_id, p as CardProgress])
      );

      const cardsWithProgress = (cardData || []).map((card) => ({
        ...card,
        progress: progressMap.get(card.id) || null,
      })) as Card[];

      setCards(deckId, cardsWithProgress);
      return cardsWithProgress;
    },
    [user, cardsCache]
  );

  const createCard = useCallback(
    async (deckId: string, cardData: { front: string; back: string; hint?: string }) => {
      const { data, error } = await supabase
        .from('cards')
        .insert({
          deck_id: deckId,
          front: cardData.front,
          back: cardData.back,
          hint: cardData.hint || null,
        })
        .select()
        .single();

      if (!error && data) {
        // Invalidate cache
        const newCard = { ...data, progress: null } as Card;
        const currentCards = cardsCache.get(deckId) || [];
        setCards(deckId, [...currentCards, newCard]);
      }

      return { data, error };
    },
    [cardsCache]
  );

  const updateCard = useCallback(
    async (cardId: string, deckId: string, updates: Partial<Card>) => {
      const { data, error } = await supabase
        .from('cards')
        .update(updates)
        .eq('id', cardId)
        .select()
        .single();

      if (!error && data) {
        const currentCards = cardsCache.get(deckId) || [];
        setCards(
          deckId,
          currentCards.map((c) =>
            c.id === cardId ? { ...data, progress: c.progress } as Card : c
          )
        );
      }

      return { data, error };
    },
    [cardsCache]
  );

  const deleteCard = useCallback(
    async (cardId: string, deckId: string) => {
      const { error } = await supabase.from('cards').delete().eq('id', cardId);
      if (!error) {
        const currentCards = cardsCache.get(deckId) || [];
        setCards(deckId, currentCards.filter((c) => c.id !== cardId));
      }
      return { error };
    },
    [cardsCache]
  );

  const fetchDashboardStats = useCallback(async (): Promise<DashboardStats | null> => {
    if (!user) return null;

    try {
      // Today's study records
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: todayRecords } = await supabase
        .from('study_records')
        .select('id')
        .eq('user_id', user.id)
        .gte('studied_at', today.toISOString());

      // Due cards count
      const { data: dueProgress } = await supabase
        .from('card_progress')
        .select('next_review')
        .eq('user_id', user.id)
        .lte('next_review', new Date().toISOString());

      // New cards (no progress yet) - count cards across all decks
      const { data: allDecksData } = await supabase
        .from('decks')
        .select('id')
        .eq('user_id', user.id);

      const deckIds = (allDecksData || []).map((d) => d.id);
      let totalCards = 0;
      let newCards = 0;

      if (deckIds.length > 0) {
        const { count: total } = await supabase
          .from('cards')
          .select('*', { count: 'exact', head: true })
          .in('deck_id', deckIds);

        const { count: studiedCount } = await supabase
          .from('card_progress')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        totalCards = total || 0;
        newCards = Math.max(0, totalCards - (studiedCount || 0));
      }

      // Weekly progress (last 7 days)
      const weeklyProgress = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        const { count } = await supabase
          .from('study_records')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .gte('studied_at', date.toISOString())
          .lt('studied_at', nextDate.toISOString());

        weeklyProgress.push({
          date: date.toISOString().split('T')[0],
          count: count || 0,
        });
      }

      // Profile for streak
      const { data: profileData } = await supabase
        .from('profiles')
        .select('streak_days')
        .eq('id', user.id)
        .single();

      const stats: DashboardStats = {
        totalCards,
        dueCards: (dueProgress?.length || 0) + newCards,
        studiedToday: todayRecords?.length || 0,
        currentStreak: profileData?.streak_days || 0,
        totalDecks: deckIds.length,
        weeklyProgress,
      };

      setStats(stats);
      return stats;
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      return null;
    }
  }, [user]);

  return {
    decks,
    loading,
    error,
    fetchDecks,
    createDeck,
    updateDeck: updateDeckData,
    deleteDeck,
    fetchCards,
    createCard,
    updateCard,
    deleteCard,
    fetchDashboardStats,
  };
}
