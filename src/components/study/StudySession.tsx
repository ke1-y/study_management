import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { X, Shuffle, Sparkles } from 'lucide-react';
import { useStudy } from '../../hooks/useStudy';
import { useDecks } from '../../hooks/useDecks';
import { FlashCard } from './FlashCard';
import { QualityButtons } from './QualityButtons';
import { StudyResult } from './StudyResult';
import { Button } from '../ui/Button';
import type { Card, StudyQuality } from '../../types';
import { useStore } from '../../stores/useStore';
import { isDue } from '../../lib/spaced-repetition';
import { generateCardVariations } from '../../lib/claude';

export function StudySession() {
  const { deckId } = useParams<{ deckId: string }>();
  const [searchParams] = useSearchParams();
  const mode = (searchParams.get('mode') as 'flashcard' | 'review') || 'flashcard';

  const navigate = useNavigate();
  const { theme } = useStore();
  const { sessionState, startSession, flipCard, rateCard, resetSession } = useStudy();
  const { fetchCards } = useDecks();

  // フェッチ済みカード（セッション開始前に保持）
  const [readyCards, setReadyCards] = useState<Card[]>([]);
  const [fetching, setFetching] = useState(true);

  // 開始前画面の状態
  const [isStarted, setIsStarted] = useState(false);
  const [variationMode, setVariationMode] = useState(false);
  const [generatingVariations, setGeneratingVariations] = useState(false);
  const [variationError, setVariationError] = useState('');

  const [restartCount, setRestartCount] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // カードのフェッチ（セッション開始前に実行）
  useEffect(() => {
    const init = async () => {
      if (!deckId) return;
      setFetching(true);
      setIsStarted(false);
      setVariationMode(false);
      setVariationError('');

      const cards = await fetchCards(deckId);
      const studyCards =
        mode === 'review' ? cards.filter((c) => isDue(c.progress)) : cards;

      if (studyCards.length === 0) {
        navigate(`/decks/${deckId}`);
        return;
      }

      setReadyCards(studyCards);
      setFetching(false);
    };
    init();
  }, [deckId, mode, restartCount]);

  // 「学習を始める」ボタン
  const handleStart = async () => {
    if (!deckId) return;
    setVariationError('');

    let variations: Record<string, string> = {};

    if (variationMode) {
      setGeneratingVariations(true);
      try {
        const deckName = readyCards[0] ? '' : '';
        // DeckのタイトルをreadyCardsから取得できないため、セッション後に取得
        variations = await generateCardVariations(
          readyCards.map((c) => ({ id: c.id, front: c.front })),
          'このデッキ'
        );
      } catch {
        setVariationError('バリエーションの生成に失敗しました。通常モードで開始します。');
        variations = {};
      } finally {
        setGeneratingVariations(false);
      }
    }

    await startSession(deckId, readyCards, mode, variations);
    setIsStarted(true);
  };

  const handleExit = () => {
    resetSession();
    navigate(deckId ? `/decks/${deckId}` : '/decks');
  };

  // ① カードフェッチ中
  if (fetching) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 dark:text-gray-400 mt-3 text-sm">読み込み中...</p>
        </div>
      </div>
    );
  }

  // ② バリエーション生成中
  if (generatingVariations) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto">
            <Sparkles size={24} className="text-primary-500 animate-pulse" />
          </div>
          <p className="font-semibold text-gray-900 dark:text-white">AIが問題を準備中...</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {readyCards.length}枚の問題文をカスタマイズしています
          </p>
          <div className="flex justify-center gap-1 mt-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ③ 開始前画面
  if (!isStarted) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
        {/* ヘッダー */}
        <div className="sticky top-0 z-10 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 py-3">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <button
              onClick={handleExit}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <X size={20} />
            </button>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {mode === 'review' ? '🔔 復習モード' : '📚 学習モード'}
            </span>
            <div className="w-10" />
          </div>
        </div>

        {/* コンテンツ */}
        <div className="flex-1 flex flex-col items-center justify-center max-w-sm mx-auto w-full px-6 gap-6">
          {/* カード枚数 */}
          <div className="text-center">
            <p className="text-5xl font-black text-gray-900 dark:text-white">{readyCards.length}</p>
            <p className="text-gray-500 dark:text-gray-400 mt-1">枚のカード</p>
          </div>

          {/* バリエーションモード切替 */}
          <div className="w-full bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Shuffle size={15} className="text-primary-500" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    バリエーションモード
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  AIが問題文を少し言い換えて出題。
                  丸暗記を防ぎ、本質的な理解を深めます。
                </p>
              </div>
              {/* トグルスイッチ */}
              <button
                onClick={() => setVariationMode((v) => !v)}
                className={`relative flex-shrink-0 w-12 h-6 rounded-full transition-colors duration-200 ${
                  variationMode ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'
                }`}
                aria-label="バリエーションモード切替"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                    variationMode ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {variationMode && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1">
                  <Sparkles size={11} />
                  開始時にClaude AIが問題を生成します（数秒かかります）
                </p>
              </div>
            )}
          </div>

          {variationError && (
            <p className="text-sm text-red-500 dark:text-red-400 text-center">{variationError}</p>
          )}

          <Button size="lg" className="w-full" onClick={handleStart}>
            学習を始める
          </Button>
        </div>
      </div>
    );
  }

  // ④ 結果画面
  if (sessionState.isComplete) {
    return (
      <StudyResult
        results={sessionState.results}
        deck={sessionState.deck}
        onRestart={() => {
          resetSession();
          setIsStarted(false);
          setRestartCount((c) => c + 1);
        }}
        onExit={handleExit}
      />
    );
  }

  // ⑤ 学習中
  if (!sessionState.cards.length) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const currentCard = sessionState.cards[sessionState.currentIndex];
  const progress = (sessionState.currentIndex / sessionState.cards.length) * 100;
  const variationFront = sessionState.cardVariations[currentCard.id];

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

          <div className="w-10" />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-between max-w-2xl mx-auto w-full px-4 py-6 gap-6">
        {/* モード表示 */}
        {sessionState.deck && (
          <div className="w-full text-center">
            <span className="text-sm text-gray-400 dark:text-gray-600">
              {mode === 'review' ? '🔔 復習モード' : '📚 学習モード'}
              {sessionState.variationMode && (
                <span className="ml-2 text-primary-500">
                  <Shuffle size={12} className="inline mb-0.5" /> バリエーション
                </span>
              )}
              {' — '}
              {sessionState.deck.title}
            </span>
          </div>
        )}

        {/* フラッシュカード */}
        <div className="flex-1 flex items-center justify-center w-full">
          <FlashCard
            card={currentCard}
            isFlipped={sessionState.isFlipped}
            onFlip={flipCard}
            variationFront={variationFront}
          />
        </div>

        {/* ヒント */}
        {currentCard.hint && !sessionState.isFlipped && (
          <p className="text-sm text-gray-400 dark:text-gray-600 text-center">
            💡 ヒント: {currentCard.hint}
          </p>
        )}

        {/* アクション */}
        <div className="w-full space-y-3">
          {!sessionState.isFlipped ? (
            <Button size="lg" className="w-full" onClick={flipCard}>
              答えを確認
            </Button>
          ) : (
            <>
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 font-medium">
                どのくらい覚えていましたか？
              </p>
              <QualityButtons onRate={(q: StudyQuality) => rateCard(q)} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
