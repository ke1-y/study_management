import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@supabase/supabase-js';
import type { Profile, Deck, Card, DashboardStats } from '../types';

interface AppState {
  // Auth
  user: User | null;
  profile: Profile | null;
  setUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;

  // Decks cache
  decks: Deck[];
  setDecks: (decks: Deck[]) => void;
  updateDeck: (deck: Deck) => void;
  removeDeck: (deckId: string) => void;

  // Cards cache
  cardsCache: Map<string, Card[]>;
  setCards: (deckId: string, cards: Card[]) => void;

  // Dashboard stats
  stats: DashboardStats | null;
  setStats: (stats: DashboardStats) => void;

  // UI state
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      user: null,
      profile: null,
      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),

      // Theme
      theme: 'light',
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),
      setTheme: (theme) => set({ theme }),

      // Decks
      decks: [],
      setDecks: (decks) => set({ decks }),
      updateDeck: (deck) =>
        set((state) => ({
          decks: state.decks.map((d) => (d.id === deck.id ? deck : d)),
        })),
      removeDeck: (deckId) =>
        set((state) => ({
          decks: state.decks.filter((d) => d.id !== deckId),
        })),

      // Cards
      cardsCache: new Map(),
      setCards: (deckId, cards) =>
        set((state) => {
          const newCache = new Map(state.cardsCache);
          newCache.set(deckId, cards);
          return { cardsCache: newCache };
        }),

      // Stats
      stats: null,
      setStats: (stats) => set({ stats }),

      // UI
      isLoading: false,
      setIsLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'studyai-store',
      partialize: (state) => ({
        theme: state.theme,
        // Don't persist user/auth data — handled by Supabase session
      }),
    }
  )
);
