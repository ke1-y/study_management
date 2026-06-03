import { useState } from 'react';
import { Sparkles, Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Input';
import { generateCardsFromText } from '../../lib/claude';
import { useDecks } from '../../hooks/useDecks';

interface AIImportModalProps {
  deckId: string;
  deckTitle: string;
  onSuccess: () => void;
  onCancel: () => void;
}

interface GeneratedCard {
  front: string;
  back: string;
  hint?: string;
  selected: boolean;
}

export function AIImportModal({ deckId, deckTitle, onSuccess, onCancel }: AIImportModalProps) {
  const [text, setText] = useState('');
  const [cardCount, setCardCount] = useState(10);
  const [step, setStep] = useState<'input' | 'preview' | 'saving'>('input');
  const [generatedCards, setGeneratedCards] = useState<GeneratedCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { createCard } = useDecks();

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('テキストを入力してください');
      return;
    }
    if (!import.meta.env.VITE_CLAUDE_API_KEY) {
      setError('Claude APIキーが設定されていません。.envファイルを確認してください。');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const cards = await generateCardsFromText(text, deckTitle, cardCount);
      setGeneratedCards(cards.map((c) => ({ ...c, selected: true })));
      setStep('preview');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'AI生成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const selectedCards = generatedCards.filter((c) => c.selected);
    if (selectedCards.length === 0) return;

    setStep('saving');

    try {
      for (const card of selectedCards) {
        await createCard(deckId, {
          front: card.front,
          back: card.back,
          hint: card.hint,
        });
      }
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '保存に失敗しました');
      setStep('preview');
    }
  };

  const toggleCard = (index: number) => {
    setGeneratedCards((prev) =>
      prev.map((c, i) => (i === index ? { ...c, selected: !c.selected } : c))
    );
  };

  const selectedCount = generatedCards.filter((c) => c.selected).length;

  if (step === 'input') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
          <Sparkles size={18} />
          <p className="text-sm font-medium">テキストや資料からAIが自動でカードを作成します</p>
        </div>

        <Textarea
          label="テキスト・資料"
          placeholder="学習したい内容、教科書のテキスト、メモなどを貼り付けてください..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          className="text-sm"
        />

        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex-shrink-0">
            生成枚数:
          </label>
          <input
            type="range"
            min={3}
            max={20}
            value={cardCount}
            onChange={(e) => setCardCount(Number(e.target.value))}
            className="flex-1 accent-primary-500"
          />
          <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 w-8 text-right">
            {cardCount}
          </span>
        </div>

        {error && (
          <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onCancel}>
            キャンセル
          </Button>
          <Button
            className="flex-1"
            isLoading={loading}
            icon={<Sparkles size={14} />}
            onClick={handleGenerate}
          >
            AI生成
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'preview' || step === 'saving') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {selectedCount}/{generatedCards.length}枚を選択中
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setGeneratedCards((prev) => prev.map((c) => ({ ...c, selected: true })))}
              className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
            >
              全選択
            </button>
            <span className="text-gray-300 dark:text-gray-700">|</span>
            <button
              onClick={() => setGeneratedCards((prev) => prev.map((c) => ({ ...c, selected: false })))}
              className="text-xs text-gray-500 hover:underline"
            >
              全解除
            </button>
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
          {generatedCards.map((card, index) => (
            <button
              key={index}
              onClick={() => toggleCard(index)}
              className={`w-full text-left p-3 rounded-xl border-2 transition-colors ${
                card.selected
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
              }`}
            >
              <div className="flex items-start gap-2">
                <div
                  className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    card.selected ? 'bg-primary-500 text-white' : 'border-2 border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {card.selected && <Check size={12} />}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{card.front}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{card.back}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {error && (
          <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setStep('input')}>
            戻る
          </Button>
          <Button
            className="flex-1"
            isLoading={step === 'saving'}
            disabled={selectedCount === 0}
            onClick={handleSave}
          >
            {selectedCount}枚を追加
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
