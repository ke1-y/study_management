import { useState } from 'react';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { useDecks } from '../../hooks/useDecks';
import type { Deck } from '../../types';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#06b6d4',
];

const EMOJIS = ['📚', '🧠', '✏️', '🔬', '🌍', '💻', '🎵', '🏃', '🍎', '💡', '🔤', '📊'];

interface DeckFormProps {
  deck?: Deck;
  onSuccess: () => void;
  onCancel: () => void;
}

export function DeckForm({ deck, onSuccess, onCancel }: DeckFormProps) {
  const [title, setTitle] = useState(deck?.title || '');
  const [description, setDescription] = useState(deck?.description || '');
  const [color, setColor] = useState(deck?.color || '#6366f1');
  const [emoji, setEmoji] = useState(deck?.emoji || '📚');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { createDeck, updateDeck } = useDecks();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('タイトルを入力してください');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (deck) {
        const { error } = await updateDeck(deck.id, { title, description, color, emoji });
        if (error) throw error;
      } else {
        const { error } = await createDeck({ title, description, color, emoji });
        if (error) throw error;
      }
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Preview */}
      <div className="flex items-center justify-center">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-sm"
          style={{ backgroundColor: color + '25', border: `2px solid ${color}40` }}
        >
          {emoji}
        </div>
      </div>

      {/* Emoji picker */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">絵文字</label>
        <div className="flex flex-wrap gap-2">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmoji(e)}
              className={`w-9 h-9 text-xl rounded-lg flex items-center justify-center transition-colors ${
                emoji === e
                  ? 'bg-primary-100 dark:bg-primary-900/40 ring-2 ring-primary-500'
                  : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      {/* Color picker */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">カラー</label>
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'scale-125 ring-2 ring-offset-2 ring-gray-400 dark:ring-offset-gray-900' : 'hover:scale-110'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <Input
        label="タイトル *"
        placeholder="例: 英単語 TOEIC"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        autoFocus
      />

      <Textarea
        label="説明（任意）"
        placeholder="このデッキについての説明"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
      />

      {error && (
        <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>
          キャンセル
        </Button>
        <Button type="submit" className="flex-1" isLoading={loading}>
          {deck ? '保存' : '作成'}
        </Button>
      </div>
    </form>
  );
}
