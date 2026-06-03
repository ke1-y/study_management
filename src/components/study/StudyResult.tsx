import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, RotateCcw, Home, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import type { StudyResult as StudyResultType, Deck } from '../../types';
import { getStudyAdvice } from '../../lib/claude';

interface StudyResultProps {
  results: StudyResultType[];
  deck: Deck | null;
  onRestart: () => void;
  onExit: () => void;
}

export function StudyResult({ results, deck, onRestart, onExit }: StudyResultProps) {
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const navigate = useNavigate();

  const correctCount = results.filter((r) => r.quality >= 3).length;
  const correctRate = results.length > 0 ? correctCount / results.length : 0;
  const totalTime = results.reduce((sum, r) => sum + r.timeSpent, 0);

  const getGrade = () => {
    if (correctRate >= 0.9) return { grade: 'S', emoji: '🏆', text: '素晴らしい！', color: 'text-yellow-500' };
    if (correctRate >= 0.7) return { grade: 'A', emoji: '⭐', text: 'よくできました！', color: 'text-blue-500' };
    if (correctRate >= 0.5) return { grade: 'B', emoji: '👍', text: 'もう少し！', color: 'text-green-500' };
    return { grade: 'C', emoji: '💪', text: '復習が必要です', color: 'text-orange-500' };
  };

  const { grade, emoji, text, color } = getGrade();

  useEffect(() => {
    const fetchAdvice = async () => {
      if (!import.meta.env.VITE_CLAUDE_API_KEY) return;
      setLoadingAdvice(true);
      try {
        const advice = await getStudyAdvice(correctRate, results.length, totalTime);
        setAiAdvice(advice);
      } catch {
        // Silently fail
      } finally {
        setLoadingAdvice(false);
      }
    };
    fetchAdvice();
  }, []);

  // Distribution of quality ratings
  const distribution = [0, 1, 2, 3, 4, 5].map((q) => ({
    quality: q,
    count: results.filter((r) => r.quality === q).length,
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 space-y-5 animate-fade-in">
        {/* Result header */}
        <div className="text-center">
          <div className="text-5xl mb-3">{emoji}</div>
          <div className={`text-6xl font-black ${color} mb-1`}>{grade}</div>
          <p className="text-lg font-bold text-gray-900 dark:text-white">{text}</p>
          {deck && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{deck.title}</p>}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {Math.round(correctRate * 100)}%
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">正解率</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{results.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">学習枚数</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {Math.floor(totalTime / 60)}:{String(Math.floor(totalTime % 60)).padStart(2, '0')}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">学習時間</p>
          </div>
        </div>

        {/* Quality distribution */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">回答分布</h3>
          <div className="space-y-2">
            {distribution
              .filter((d) => d.count > 0)
              .reverse()
              .map(({ quality, count }) => {
                const labels = ['全忘れ', '難しい', 'うろ覚え', '思い出せた', '簡単', '完璧！'];
                const colors = [
                  'bg-red-400',
                  'bg-orange-400',
                  'bg-yellow-400',
                  'bg-lime-400',
                  'bg-green-400',
                  'bg-emerald-500',
                ];
                return (
                  <div key={quality} className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-16">{labels[quality]}</span>
                    <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                      <div
                        className={`${colors[quality]} h-2 rounded-full transition-all`}
                        style={{ width: `${(count / results.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-6 text-right">{count}</span>
                  </div>
                );
              })}
          </div>
        </div>

        {/* AI Advice */}
        {(aiAdvice || loadingAdvice) && (
          <div className="bg-gradient-to-r from-primary-50 to-indigo-50 dark:from-primary-900/20 dark:to-indigo-900/20 rounded-2xl p-4 border border-primary-100 dark:border-primary-800">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-primary-500" />
              <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">AIアドバイス</span>
            </div>
            {loadingAdvice ? (
              <div className="flex gap-1">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{aiAdvice}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button size="lg" className="w-full" icon={<RotateCcw size={16} />} onClick={onRestart}>
            もう一度
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            icon={<Home size={16} />}
            onClick={onExit}
          >
            デッキに戻る
          </Button>
        </div>
      </div>
    </div>
  );
}
