import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { AuthPage } from './components/auth/AuthPage';
import { Dashboard } from './components/dashboard/Dashboard';
import { DeckList } from './components/decks/DeckList';
import { DeckDetail } from './components/decks/DeckDetail';
import { StudySession } from './components/study/StudySession';
import { StatsPage } from './components/stats/StatsPage';
import { DemoDashboard } from './components/demo/DemoWrapper';
import { useAuth } from './hooks/useAuth';
import { useStore } from './stores/useStore';
import type { Deck } from './types';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

// Inline review page that shows all due cards across decks
function ReviewPage() {
  const navigate = useNavigate();
  const { decks } = useStore();

  const dueDecks = decks.filter((d: Deck) => (d.due_count || 0) > 0);

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-4 animate-fade-in">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">今日の復習</h1>

      {dueDecks.length === 0 ? (
        <div className="text-center py-16">
          <span className="text-5xl">🎉</span>
          <p className="font-semibold text-gray-700 dark:text-gray-300 mt-3">全ての復習が完了！</p>
          <p className="text-sm text-gray-400 mt-1">素晴らしい！また明日も続けましょう</p>
        </div>
      ) : (
        <div className="space-y-3">
          {dueDecks.map((deck: Deck) => (
            <button
              key={deck.id}
              onClick={() => navigate(`/study/${deck.id}?mode=review`)}
              className="w-full flex items-center gap-3 p-4 bg-white dark:bg-gray-900 rounded-2xl shadow-sm hover:shadow-md active:scale-[0.98] transition-all text-left"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ backgroundColor: deck.color + '25' }}
              >
                {deck.emoji}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 dark:text-white">{deck.title}</p>
                <p className="text-sm text-primary-600 dark:text-primary-400 mt-0.5">
                  {deck.due_count}枚が復習待ち
                </p>
              </div>
              <span className="text-primary-500 text-lg">→</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const { theme } = useStore();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error);
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/decks"
          element={
            <ProtectedRoute>
              <Layout>
                <DeckList />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/decks/new"
          element={
            <ProtectedRoute>
              <Layout>
                <DeckList />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/decks/:deckId"
          element={
            <ProtectedRoute>
              <Layout>
                <DeckDetail />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/study/:deckId"
          element={
            <ProtectedRoute>
              <StudySession />
            </ProtectedRoute>
          }
        />
        <Route
          path="/review"
          element={
            <ProtectedRoute>
              <Layout>
                <ReviewPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/stats"
          element={
            <ProtectedRoute>
              <Layout>
                <StatsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Demo route - UI preview without Supabase */}
        <Route
          path="/demo"
          element={
            <Layout>
              <DemoDashboard />
            </Layout>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
