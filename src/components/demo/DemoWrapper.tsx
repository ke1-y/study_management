/**
 * DemoDashboard - Standalone demo of the dashboard UI (no Supabase needed)
 */
import { useNavigate } from 'react-router-dom';
import { Flame, BookOpen, Target, TrendingUp, ChevronRight, Zap } from 'lucide-react';
import { Button } from '../ui/Button';

const MOCK_DECKS = [
  { id: 'd1', title: '英単語 TOEIC', emoji: '📖', color: '#6366f1', description: 'TOEIC 800点対策', card_count: 45, due_count: 12 },
  { id: 'd2', title: '数学 基礎', emoji: '🔢', color: '#22c55e', description: '高校数学の基礎', card_count: 30, due_count: 5 },
  { id: 'd3', title: '日本史', emoji: '🏯', color: '#f97316', description: '幕末〜近代史', card_count: 60, due_count: 0 },
];

const MOCK_WEEKLY = [
  { date: '2026-05-21', count: 15 },
  { date: '2026-05-22', count: 28 },
  { date: '2026-05-23', count: 22 },
  { date: '2026-05-24', count: 35 },
  { date: '2026-05-25', count: 18 },
  { date: '2026-05-26', count: 31 },
  { date: '2026-05-27', count: 24 },
];

export function DemoDashboard() {
  const navigate = useNavigate();
  const todayDate = new Date().toLocaleDateString('ja-JP', {
    month: 'long', day: 'numeric', weekday: 'short',
  });
  const dueDecks = MOCK_DECKS.filter(d => d.due_count > 0);

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-5 animate-fade-in">
      {/* Greeting */}
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{todayDate}</p>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
          田中さん、今日も頑張りましょう！
        </h2>
      </div>

      {/* Due cards CTA */}
      <div className="bg-gradient-to-r from-primary-500 to-indigo-600 rounded-2xl p-5 text-white cursor-pointer active:scale-[0.98] transition-transform">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap size={16} className="text-yellow-300" />
              <span className="text-sm font-medium text-primary-100">復習タイム</span>
            </div>
            <p className="text-2xl font-bold">17枚</p>
            <p className="text-primary-100 text-sm">復習待ちのカード</p>
          </div>
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
            <span className="text-3xl">📚</span>
          </div>
        </div>
        <div className="mt-3 bg-white/20 rounded-xl px-4 py-2 text-sm font-medium text-center">
          今すぐ復習する →
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={<Flame size={20} className="text-orange-500" />} label="連続学習" value="7日" bg="bg-orange-50 dark:bg-orange-900/20" />
        <StatCard icon={<Target size={20} className="text-primary-500" />} label="今日の学習" value="24枚" bg="bg-primary-50 dark:bg-primary-900/20" />
        <StatCard icon={<BookOpen size={20} className="text-blue-500" />} label="総カード数" value="135枚" bg="bg-blue-50 dark:bg-blue-900/20" />
        <StatCard icon={<TrendingUp size={20} className="text-green-500" />} label="デッキ数" value="3個" bg="bg-green-50 dark:bg-green-900/20" />
      </div>

      {/* Weekly Activity */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">週間学習記録</h3>
        <WeeklyChart data={MOCK_WEEKLY} />
      </div>

      {/* Due Decks */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">復習が必要なデッキ</h3>
        <div className="space-y-2">
          {dueDecks.map(deck => (
            <button
              key={deck.id}
              className="w-full flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-xl shadow-sm hover:shadow-md active:scale-[0.98] transition-all text-left"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ backgroundColor: deck.color + '20' }}>
                {deck.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{deck.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{deck.due_count}枚が復習待ち</p>
              </div>
              <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" size="lg" className="flex-col h-auto py-4 gap-1">
          <span className="text-xl">📖</span>
          <span className="text-xs">デッキ一覧</span>
        </Button>
        <Button variant="secondary" size="lg" className="flex-col h-auto py-4 gap-1">
          <span className="text-xl">➕</span>
          <span className="text-xs">新規作成</span>
        </Button>
      </div>

      {/* Demo notice */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3 text-center">
        <p className="text-xs text-amber-700 dark:text-amber-400">
          🎨 デモモード — Supabaseを設定すると実際のデータが表示されます
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: string; bg: string }) {
  return (
    <div className={`${bg} rounded-2xl p-4`}>
      <div className="mb-2">{icon}</div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}

function WeeklyChart({ data }: { data: { date: string; count: number }[] }) {
  const maxCount = Math.max(...data.map(d => d.count), 1);
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  const BAR_HEIGHT = 72; // px

  return (
    <div className="flex items-end justify-between gap-1" style={{ height: `${BAR_HEIGHT + 20}px` }}>
      {data.map(day => {
        const barH = Math.max((day.count / maxCount) * BAR_HEIGHT, 4);
        const date = new Date(day.date);
        const dayLabel = days[date.getDay()];
        const isToday = day.date === new Date().toISOString().split('T')[0];

        return (
          <div key={day.date} className="flex-1 flex flex-col items-center justify-end gap-1">
            <div
              className={`w-full rounded-t-lg transition-all ${isToday ? 'bg-primary-500' : day.count > 0 ? 'bg-primary-200 dark:bg-primary-800' : 'bg-gray-100 dark:bg-gray-800'}`}
              style={{ height: `${barH}px` }}
            />
            <span className={`text-xs ${isToday ? 'text-primary-600 dark:text-primary-400 font-bold' : 'text-gray-400'}`}>
              {dayLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}
