import { useState } from 'react';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { useDecks } from '../../hooks/useDecks';
import type { Card } from '../../types';

interface CardFormProps {
  deckId: string;
  card?: Card;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CardForm({ deckId, card, onSuccess, onCancel }: CardFormProps) {
  const [front, setFront] = useState(card?.front || '');
  const [back, setBack] = useState(card?.back || '');
  const [hint, setHint] = useState(card?.hint || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addAnother, setAddAnother] = useState(false);

  const { createCard, updateCard } = useDecks();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim()) {
      setError('問題（表）を入力してください');
      return;
    }
    if (!back.trim()) {
      setError('答え（裏）を入力してください');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (card) {
        const { error } = await updateCard(card.id, deckId, {
          front: front.trim(),
          back: back.trim(),
          hint: hint.trim() || undefined,
        });
        if (error) throw error;
        onSuccess();
      } else {
        const { error } = await createCard(deckId, {
          front: front.trim(),
          back: back.trim(),
          hint: hint.trim() || undefined,
        });
        if (error) throw error;

        if (addAnother) {
          // Reset form for next card
          setFront('');
          setBack('');
          setHint('');
        } else {
          onSuccess();
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Front (Question) */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 space-y-2">
        <label className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
          表面（問題）
        </label>
        <Textarea
          placeholder="例: Appleの意味は？"
          value={front}
          onChange={(e) => setFront(e.target.value)}
          rows={3}
          required
          autoFocus
          className="bg-white dark:bg-gray-900 border-0 shadow-sm"
        />
      </div>

      {/* Back (Answer) */}
      <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 space-y-2">
        <label className="text-xs font-semibold text-green-700 dark:text-green-300 uppercase tracking-wide">
          裏面（答え）
        </label>
        <Textarea
          placeholder="例: りんご"
          value={back}
          onChange={(e) => setBack(e.target.value)}
          rows={3}
          required
          className="bg-white dark:bg-gray-900 border-0 shadow-sm"
        />
      </div>

      {/* Hint */}
      <Input
        label="ヒント（任意）"
        placeholder="例: 果物の一種"
        value={hint}
        onChange={(e) => setHint(e.target.value)}
      />

      {error && (
        <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      {/* Add another toggle (only for new cards) */}
      {!card && (
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={addAnother}
            onChange={(e) => setAddAnother(e.target.checked)}
            className="w-4 h-4 rounded accent-primary-500"
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">続けてカードを追加</span>
        </label>
      )}

      <div className="flex gap-3 pt-1">
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>
          キャンセル
        </Button>
        <Button type="submit" className="flex-1" isLoading={loading}>
          {card ? '保存' : addAnother ? '追加して続ける' : '追加'}
        </Button>
      </div>
    </form>
  );
}
