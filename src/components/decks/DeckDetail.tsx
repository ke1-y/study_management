import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Play, RotateCw, Edit2, Trash2, MoreVertical, Sparkles } from 'lucide-react';
import { useDecks } from '../../hooks/useDecks';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { CardForm } from '../cards/CardForm';
import { AIImportModal } from '../cards/AIImportModal';
import type { Card, Deck } from '../../types';
import { isDue } from '../../lib/spaced-repetition';

export function DeckDetail() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const { decks, fetchCards, fetchDecks, deleteCard, updateCard } = useDecks();

  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddCard, setShowAddCard] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [showAIImport, setShowAIImport] = useState(false);
  const [menuCardId, setMenuCardId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!deckId) return;
      setLoading(true);

      // Fetch deck from store or DB
      await fetchDecks();
      const deckData = decks.find((d) => d.id === deckId) || null;
      setDeck(deckData);

      const cardData = await fetchCards(deckId);
      setCards(cardData);
      setLoading(false);
    };
    load();
  }, [deckId]);

  // Update deck from store when decks change
  useEffect(() => {
    if (deckId) {
      const d = decks.find((d) => d.id === deckId);
      if (d) setDeck(d);
    }
  }, [decks, deckId]);

  const dueCount = cards.filter((c) => isDue(c.progress)).length;
  const newCount = cards.filter((c) => !c.progress).length;

  const handleDeleteCard = async (card: Card) => {
    if (!deckId || !confirm(`このカードを削除しますか？`)) return;
    await deleteCard(card.id, deckId);
    setCards((prev) => prev.filter((c) => c.id !== card.id));
    setMenuCardId(null);
  };

  const handleCardUpdated = () => {
    if (deckId) {
      fetchCards(deckId).then(setCards);
    }
    setShowAddCard(false);
    setEditingCard(null);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-5 animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded-xl w-1/2" />
        <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-200 dark:bg-gray-800 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-5 text-center">
        <p className="text-gray-500">デッキが見つかりません</p>
        <Button className="mt-4" onClick={() => navigate('/decks')}>
          戻る
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-4 animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => navigate('/decks')}
        className="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors text-sm"
      >
        <ArrowLeft size={16} />
        デッキ一覧
      </button>

      {/* Deck header */}
      <div
        className="rounded-2xl p-5 text-white"
        style={{ background: `linear-gradient(135deg, ${deck.color}, ${deck.color}cc)` }}
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="text-4xl">{deck.emoji}</span>
            <h1 className="text-xl font-bold mt-2">{deck.title}</h1>
            {deck.description && (
              <p className="text-white/70 text-sm mt-0.5">{deck.description}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">{cards.length}</p>
            <p className="text-white/70 text-sm">カード</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4 mt-4 text-sm">
          {newCount > 0 && (
            <span className="bg-white/20 px-2 py-0.5 rounded-full">🆕 新規 {newCount}枚</span>
          )}
          {dueCount > 0 && (
            <span className="bg-white/20 px-2 py-0.5 rounded-full">🔔 復習 {dueCount}枚</span>
          )}
          {dueCount === 0 && newCount === 0 && cards.length > 0 && (
            <span className="bg-white/20 px-2 py-0.5 rounded-full">✅ 全て完了</span>
          )}
        </div>
      </div>

      {/* Study buttons */}
      {cards.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Button
            size="lg"
            icon={<Play size={16} />}
            onClick={() => navigate(`/study/${deckId}`)}
          >
            学習する
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon={<RotateCw size={16} />}
            onClick={() => navigate(`/study/${deckId}?mode=review`)}
            disabled={dueCount === 0}
          >
            復習 ({dueCount})
          </Button>
        </div>
      )}

      {/* Cards section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900 dark:text-white">カード一覧</h2>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={<Sparkles size={14} />}
              onClick={() => setShowAIImport(true)}
            >
              AI生成
            </Button>
            <Button
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => setShowAddCard(true)}
            >
              追加
            </Button>
          </div>
        </div>

        {cards.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl">
            <span className="text-4xl">✏️</span>
            <p className="text-gray-600 dark:text-gray-400 font-medium mt-3">カードがありません</p>
            <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">カードを追加して学習を始めましょう</p>
            <div className="flex gap-2 justify-center mt-4">
              <Button onClick={() => setShowAddCard(true)} icon={<Plus size={14} />}>
                カードを追加
              </Button>
              <Button variant="secondary" onClick={() => setShowAIImport(true)} icon={<Sparkles size={14} />}>
                AIで生成
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {cards.map((card) => (
              <div
                key={card.id}
                className="relative bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm"
              >
                <div className="pr-8">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{card.front}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{card.back}</p>

                  {/* Progress indicator */}
                  {card.progress && (
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-1">
                        <div
                          className="bg-primary-500 h-1 rounded-full"
                          style={{ width: `${Math.min(100, (card.progress.repetitions / 5) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-400">
                        {card.progress.repetitions}回
                      </span>
                    </div>
                  )}
                </div>

                {/* Menu button */}
                <button
                  onClick={() => setMenuCardId(menuCardId === card.id ? null : card.id)}
                  className="absolute right-3 top-3 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <MoreVertical size={14} />
                </button>

                {/* Dropdown */}
                {menuCardId === card.id && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuCardId(null)} />
                    <div className="absolute right-2 top-8 z-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 min-w-[130px]">
                      <button
                        onClick={() => {
                          setEditingCard(card);
                          setMenuCardId(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <Edit2 size={13} />
                        編集
                      </button>
                      <button
                        onClick={() => handleDeleteCard(card)}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 size={13} />
                        削除
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Card Modal */}
      <Modal isOpen={showAddCard} onClose={() => setShowAddCard(false)} title="カードを追加">
        {deckId && (
          <CardForm deckId={deckId} onSuccess={handleCardUpdated} onCancel={() => setShowAddCard(false)} />
        )}
      </Modal>

      {/* Edit Card Modal */}
      <Modal isOpen={!!editingCard} onClose={() => setEditingCard(null)} title="カードを編集">
        {editingCard && deckId && (
          <CardForm
            deckId={deckId}
            card={editingCard}
            onSuccess={handleCardUpdated}
            onCancel={() => setEditingCard(null)}
          />
        )}
      </Modal>

      {/* AI Import Modal */}
      <Modal isOpen={showAIImport} onClose={() => setShowAIImport(false)} title="AIでカードを生成" size="lg">
        {deckId && (
          <AIImportModal
            deckId={deckId}
            deckTitle={deck.title}
            onSuccess={() => {
              setShowAIImport(false);
              if (deckId) fetchCards(deckId).then(setCards);
            }}
            onCancel={() => setShowAIImport(false)}
          />
        )}
      </Modal>
    </div>
  );
}
