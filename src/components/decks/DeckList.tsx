import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Search, ChevronRight, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { useDecks } from '../../hooks/useDecks';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { DeckForm } from './DeckForm';
import type { Deck } from '../../types';

export function DeckList() {
  const { decks, loading, fetchDecks, deleteDeck } = useDecks();
  const [search, setSearch] = useState('');
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [menuDeckId, setMenuDeckId] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // /decks/new に来たら作成モーダルを開く
  const showCreateModal = location.pathname === '/decks/new';
  const setShowCreateModal = (open: boolean) => {
    navigate(open ? '/decks/new' : '/decks', { replace: true });
  };

  useEffect(() => {
    fetchDecks();
  }, []);

  const filtered = decks.filter(
    (d) =>
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      (d.description || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (deck: Deck) => {
    if (!confirm(`「${deck.title}」を削除しますか？すべてのカードも削除されます。`)) return;
    await deleteDeck(deck.id);
    setMenuDeckId(null);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">マイデッキ</h1>
        <Button
          size="sm"
          onClick={() => setShowCreateModal(true)}
          icon={<Plus size={16} />}
        >
          作成
        </Button>
      </div>

      {/* Search */}
      <Input
        placeholder="デッキを検索..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        icon={<Search size={16} />}
      />

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="text-center py-16">
          <span className="text-5xl">📚</span>
          <p className="text-gray-600 dark:text-gray-400 font-medium mt-3">
            {search ? '検索結果がありません' : 'デッキがありません'}
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">
            {search ? '別のキーワードで検索してください' : 'デッキを作成して学習を始めましょう'}
          </p>
          {!search && (
            <Button
              className="mt-4"
              onClick={() => setShowCreateModal(true)}
              icon={<Plus size={16} />}
            >
              最初のデッキを作成
            </Button>
          )}
        </div>
      )}

      {/* Deck list */}
      <div className="space-y-3">
        {filtered.map((deck) => (
          <div key={deck.id} className="relative">
            <button
              onClick={() => navigate(`/decks/${deck.id}`)}
              className="w-full flex items-center gap-3 p-4 bg-white dark:bg-gray-900 rounded-2xl shadow-sm hover:shadow-md active:scale-[0.98] transition-all text-left"
            >
              {/* Emoji + Color */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ backgroundColor: deck.color + '25' }}
              >
                {deck.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white truncate">{deck.title}</p>
                {deck.description && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">{deck.description}</p>
                )}
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{deck.card_count || 0}枚</span>
                  {(deck.due_count || 0) > 0 && (
                    <span className="text-xs bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-medium">
                      {deck.due_count}枚が復習待ち
                    </span>
                  )}
                </div>
              </div>

              <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
            </button>

            {/* Context menu button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMenuDeckId(menuDeckId === deck.id ? null : deck.id);
              }}
              className="absolute right-10 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <MoreVertical size={16} />
            </button>

            {/* Dropdown menu */}
            {menuDeckId === deck.id && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuDeckId(null)} />
                <div className="absolute right-2 top-12 z-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 min-w-[140px]">
                  <button
                    onClick={() => {
                      setEditingDeck(deck);
                      setMenuDeckId(null);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <Edit2 size={14} />
                    編集
                  </button>
                  <button
                    onClick={() => handleDelete(deck)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={14} />
                    削除
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Create Deck Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="新しいデッキを作成"
      >
        <DeckForm
          onSuccess={() => {
            setShowCreateModal(false);
            fetchDecks();
          }}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Deck Modal */}
      <Modal
        isOpen={!!editingDeck}
        onClose={() => setEditingDeck(null)}
        title="デッキを編集"
      >
        {editingDeck && (
          <DeckForm
            deck={editingDeck}
            onSuccess={() => {
              setEditingDeck(null);
              fetchDecks();
            }}
            onCancel={() => setEditingDeck(null)}
          />
        )}
      </Modal>
    </div>
  );
}
