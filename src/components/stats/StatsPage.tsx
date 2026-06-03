import { useEffect, useState } from 'react';
import { Calendar, Flame, Target, TrendingUp, LogOut } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { useAuth } from '../../hooks/useAuth';
import { useDecks } from '../../hooks/useDecks';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import type { DashboardStats } from '../../types';

export function StatsPage() {
  const { user, profile } = useStore();
  const { signOut } = useAuth();
  const { fetchDashboardStats, decks, fetchDecks } = useDecks();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentSessions, setRecentSessions] = useState<Array<{
    id: string;
    deck_title: string;
    cards_studied: number;
    correct_count: number;
    ended_at: string;
    duration_seconds: number;
  }>>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchDecks();
      const s = await fetchDashboardStats();
      if (s) setStats(s);

      // Fetch recent sessions
      if (user) {
        const { data } = await supabase
          .from('study_sessions')
          .select('id, deck_id, cards_studied, correct_count, ended_at, duration_seconds')
          .eq('user_id', user.id)
          .not('ended_at', 'is', null)
          .order('ended_at', { ascending: false })
          .limit(10);

        if (data) {
          const sessionsWithDeck = data.map((s) => ({
            ...s,
            deck_title: decks.find((d) => d.id === s.deck_id)?.title || 'Unknown',
          }));
          setRecentSessions(sessionsWithDeck);
        }
      }

      setLoading(false);
    };
    load();
  }, [user]);

  const handleSignOut = async () => {
    if (confirm('ログアウトしますか？')) {
      await signOut();
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-5 animate-pulse space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-5 animate-fade-in">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">学習記録</h1>

      {/* Profile card */}
      <div className="bg-gradient-to-r from-primary-500 to-indigo-600 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm">プロフィール</p>
            <p className="text-xl font-bold mt-0.5">{profile?.username || 'ユーザー'}</p>
            <p className="text-white/70 text-sm mt-0.5">{user?.email}</p>
          </div>
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-3xl">
            {profile?.username?.[0]?.toUpperCase() || '👤'}
          </div>
        </div>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Flame size={18} className="text-orange-500" />
            <span className="text-sm text-gray-500 dark:text-gray-400">連続学習日数</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.currentStreak || 0}<span className="text-base font-normal text-gray-500 ml-1">日</span></p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Target size={18} className="text-primary-500" />
            <span className="text-sm text-gray-500 dark:text-gray-400">今日の学習</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.studiedToday || 0}<span className="text-base font-normal text-gray-500 ml-1">枚</span></p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={18} className="text-green-500" />
            <span className="text-sm text-gray-500 dark:text-gray-400">総カード数</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.totalCards || 0}<span className="text-base font-normal text-gray-500 ml-1">枚</span></p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={18} className="text-blue-500" />
            <span className="text-sm text-gray-500 dark:text-gray-400">デッキ数</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.totalDecks || 0}<span className="text-base font-normal text-gray-500 ml-1">個</span></p>
        </div>
      </div>

      {/* Weekly chart */}
      {stats?.weeklyProgress && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">週間学習グラフ</h3>
          <WeeklyBarChart data={stats.weeklyProgress} />
        </div>
      )}

      {/* Recent sessions */}
      {recentSessions.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">最近の学習セッション</h3>
          <div className="space-y-2">
            {recentSessions.map((session) => {
              const correctRate = session.cards_studied > 0
                ? Math.round((session.correct_count / session.cards_studied) * 100)
                : 0;
              const date = new Date(session.ended_at);
              const dateStr = date.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

              return (
                <div key={session.id} className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{session.deck_title}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-600 mt-0.5">{dateStr}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{session.cards_studied}枚</p>
                    <p className={`text-xs font-medium ${correctRate >= 70 ? 'text-green-500' : correctRate >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                      {correctRate}% 正解
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sign out */}
      <Button
        variant="ghost"
        className="w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
        icon={<LogOut size={16} />}
        onClick={handleSignOut}
      >
        ログアウト
      </Button>
    </div>
  );
}

function WeeklyBarChart({ data }: { data: { date: string; count: number }[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const days = ['日', '月', '火', '水', '木', '金', '土'];

  return (
    <div className="flex items-end justify-between gap-1.5 h-28">
      {data.map((day) => {
        const height = Math.max((day.count / maxCount) * 100, 3);
        const date = new Date(day.date);
        const dayLabel = days[date.getDay()];
        const isToday = day.date === new Date().toISOString().split('T')[0];

        return (
          <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5">
            {day.count > 0 && (
              <span className="text-xs text-gray-400 dark:text-gray-600">{day.count}</span>
            )}
            <div className="flex-1 flex items-end w-full">
              <div
                className={`w-full rounded-t-lg transition-all ${
                  isToday
                    ? 'bg-primary-500'
                    : day.count > 0
                    ? 'bg-primary-200 dark:bg-primary-800'
                    : 'bg-gray-100 dark:bg-gray-800'
                }`}
                style={{ height: `${height}%` }}
              />
            </div>
            <span className={`text-xs ${isToday ? 'text-primary-600 dark:text-primary-400 font-bold' : 'text-gray-400 dark:text-gray-600'}`}>
              {dayLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}
