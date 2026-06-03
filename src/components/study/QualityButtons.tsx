import { cn } from '../../lib/cn';
import type { StudyQuality } from '../../types';
import { QUALITY_LABELS } from '../../types';

interface QualityButtonsProps {
  onRate: (quality: StudyQuality) => void;
}

const BUTTONS: { quality: StudyQuality; short: string }[] = [
  { quality: 0, short: '全忘れ' },
  { quality: 1, short: '難しい' },
  { quality: 2, short: 'うろ覚え' },
  { quality: 3, short: '思い出せた' },
  { quality: 4, short: '簡単' },
  { quality: 5, short: '完璧！' },
];

const colorMap: Record<StudyQuality, string> = {
  0: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800 hover:bg-red-200 dark:hover:bg-red-900/50',
  1: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800 hover:bg-orange-200 dark:hover:bg-orange-900/50',
  2: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800 hover:bg-yellow-200 dark:hover:bg-yellow-900/50',
  3: 'bg-lime-100 dark:bg-lime-900/30 text-lime-700 dark:text-lime-300 border-lime-200 dark:border-lime-800 hover:bg-lime-200 dark:hover:bg-lime-900/50',
  4: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800 hover:bg-green-200 dark:hover:bg-green-900/50',
  5: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-200 dark:hover:bg-emerald-900/50',
};

export function QualityButtons({ onRate }: QualityButtonsProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {BUTTONS.map(({ quality, short }) => (
        <button
          key={quality}
          onClick={() => onRate(quality)}
          className={cn(
            'flex flex-col items-center justify-center py-3 px-2 rounded-xl border-2 transition-all active:scale-95 gap-1',
            colorMap[quality]
          )}
        >
          <span className="text-lg">{QUALITY_LABELS[quality].emoji}</span>
          <span className="text-xs font-semibold">{short}</span>
        </button>
      ))}
    </div>
  );
}
