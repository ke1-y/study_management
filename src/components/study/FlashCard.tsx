import { useState, useEffect } from 'react';
import type { Card } from '../../types';

interface FlashCardProps {
  card: Card;
  isFlipped: boolean;
  onFlip: () => void;
  variationFront?: string; // AIバリエーション問題文（あれば使用）
}

export function FlashCard({ card, isFlipped, onFlip, variationFront }: FlashCardProps) {
  const [animating, setAnimating] = useState(false);

  // Reset animation state when card changes
  useEffect(() => {
    setAnimating(false);
  }, [card.id]);

  const handleFlip = () => {
    if (!animating) {
      setAnimating(true);
      onFlip();
      setTimeout(() => setAnimating(false), 600);
    }
  };

  return (
    <div
      className="w-full max-w-lg cursor-pointer"
      style={{ perspective: '1000px' }}
      onClick={handleFlip}
    >
      <div
        className="relative w-full transition-transform duration-500 ease-in-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          minHeight: '280px',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 w-full bg-white dark:bg-gray-900 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center p-8 text-center"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="text-xs font-semibold text-primary-400 dark:text-primary-600 uppercase tracking-widest mb-6">
            {variationFront ? '🔀 問 題' : '問 題'}
          </div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-relaxed">
            {variationFront ?? card.front}
          </p>
          <div className="absolute bottom-5 text-xs text-gray-300 dark:text-gray-700">
            タップして答えを確認
          </div>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 w-full bg-primary-500 rounded-3xl shadow-lg flex flex-col items-center justify-center p-8 text-center"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="text-xs font-semibold text-primary-200 uppercase tracking-widest mb-6">
            答 え
          </div>
          <p className="text-xl sm:text-2xl font-bold text-white leading-relaxed">
            {card.back}
          </p>
          {card.hint && (
            <p className="text-primary-200 text-sm mt-4">
              💡 {card.hint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
