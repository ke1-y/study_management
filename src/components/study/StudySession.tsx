import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useStudy } from '../../hooks/useStudy';
import { useDecks } from '../../hooks/useDecks';
import { FlashCard } from './FlashCard';
import { QualityButtons } from './QualityButtons';
import { StudyResult } from './StudyResult';
import { Button } from '../ui/Button';
import type { StudyQuality } from '../../types';
import { useStore } from '../../stores/useStore';
import { isDue } from '../../lib/spaced-repetition';

export function StudySession() {
  const { deckId } = useParams<{ deckId: string }>();
  const [searchParams] = useSearchParams();
  const mode = (searchParams.get('mode') as 'flashcard' | 'review') || 'flashcard';

  const navigate = useNavigate();
  const { theme } = useStore();
  const { sessionState, startSession, flipCard, rateCard, resetSession } = useStudy();
  const { fetchCards } = useDecks();
  const [initializing, setInitializing] = useState(true);
  const [restartCount, setRestartCount] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const init = async () => {
      if (!deckId) return;
      setInitializing(true);
      const cards = await fetchCards(deckId);

      // For review mode, filter to only due cards
      const studyCards = mode === 'review'
        ? cards.filter((c) => isDue(c.progress))
        : cards;

      if (studyCards.length === 0) {
        navigate(`/decks/${deckId}`);
        return;
      }

      await startSession(deckId, studyCards, mode);
      setInitializing(false);
    };
    init();
  }, [deckId, mode, restartCount]);

  const handleRate = async (quality: StudyQuality) => {
    await rateCard(quality);
  };

  const handleExit = () => {
    resetSession();
    navigate(deckId ? `/decks/${deckId}` : '/decks');
  };

  if (initializing || !sessionState.cards.length) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 dark:text-gray-400 mt-3 text-sm">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (sessionState.isComplete) {
    return (
      <StudyResult
        results={sessionState.results}
        deck={sessionState.deck}
        onRestart={() => {
          resetSession();
          setRestartCount((c) => c + 1);
        }}
        onExit={handleExit}
      />
    );
  }

  const currentCard = sessionState.cards[sessionState.currentIndex];
  const progress = (sessionState.currentIndex / sessionState.cards.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={handleExit}
            className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>

          <div className="flex items-center gap-3 flex-1 mx-4">
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400 w-16 text-right">
              {sessionState.currentIndex + 1} / {sessionState.cards.length}
            </span>
          </div>

          <div className="w-10" /> {/* spacer */}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-between max-w-2xl mx-auto w-full px-4 py-6 gap-6">
        {/* Deck name */}
        {sessionState.deck && (
          <div className="w-full text-center">
            <span className="text-sm text-gray-400 dark:text-gray-600">
              {mode === 'review' ? '🔔 復習モード' : '📚 学習モード'} — {sessionState.deck.title}
            </span>
          </div>
        )}

        {/* Flash card */}
        <div className="flex-1 flex items-center justify-center w-full">
          <FlashCard
            card={currentCard}
            isFlipped={sessionState.isFlipped}
            onFlip={flipCard}
          />
        </div>

        {/* Hint */}
        {currentCard.hint && !sessionState.isFlipped && (
          <p className="text-sm text-gray-400 dark:text-gray-600 text-center">
            💡 ヒント: {currentCard.hint}
          </p>
        )}

        {/* Action area */}
        <div className="w-full space-y-3">
          {!sessionState.isFlipped ? (
            <Button
              size="lg"
              className="w-full"
              onClick={flipCard}
            >
              答えを確認
            </Button>
          ) : (
            <>
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 font-medium">
                どのくらい覚えていましたか？
              </p>
              <QualityButtons onRate={handleRate} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
