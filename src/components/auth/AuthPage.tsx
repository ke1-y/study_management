import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../stores/useStore';

export function AuthPage() {
  const { theme, toggleTheme } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) throw error;
        navigate('/');
      } else {
        if (!email || !password) {
          throw new Error('メールアドレスとパスワードを入力してください');
        }
        if (password.length < 6) {
          throw new Error('パスワードは6文字以上で入力してください');
        }
        const { error } = await signUp(email, password, username);
        if (error) throw error;
        setSuccess('確認メールを送信しました。メールを確認してください。');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'エラーが発生しました';
      // Supabase の一般的なエラーメッセージを日本語に変換
      if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials')) {
        setError('メールアドレスまたはパスワードが正しくありません');
      } else if (
        msg.includes('User already registered') ||
        msg.includes('Email already registered') ||
        msg.includes('already been registered') ||
        msg.includes('user_already_exists') ||
        msg.includes('email address already exists')
      ) {
        setError('このメールアドレスはすでに登録されています');
      } else if (msg.includes('Password should be at least')) {
        setError('パスワードは6文字以上で入力してください');
      } else if (msg.includes('Unable to validate email address')) {
        setError('有効なメールアドレスを入力してください');
      } else if (msg.includes('Email rate limit exceeded') || msg.includes('over_email_send_rate_limit')) {
        setError('しばらく時間をおいてから再度お試しください');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 flex items-center justify-center p-4">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
      >
        {theme === 'light' ? '🌙' : '☀️'}
      </button>

      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-500 rounded-2xl shadow-lg shadow-primary-200 dark:shadow-primary-900/40 mb-4">
            <span className="text-3xl">🧠</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">StudyAI</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">AI搭載スマート暗記アプリ</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl shadow-gray-100 dark:shadow-gray-950 p-6 animate-slide-up">
          {/* Tab switcher */}
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 mb-6">
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
            >
              ログイン
            </button>
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                mode === 'signup'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
              onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}
            >
              新規登録
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <Input
                label="ユーザー名"
                type="text"
                placeholder="山田 太郎"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                icon={<User size={16} />}
                autoComplete="name"
              />
            )}

            <Input
              label="メールアドレス"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail size={16} />}
              required
              autoComplete="email"
            />

            <div className="relative">
              <Input
                label="パスワード"
                type={showPassword ? 'text' : 'password'}
                placeholder={mode === 'signup' ? '6文字以上' : 'パスワード'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock size={16} />}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 bottom-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm px-3 py-2 rounded-lg">
                {success}
              </div>
            )}

            <Button
              type="submit"
              className="w-full mt-2"
              size="lg"
              isLoading={loading}
            >
              {mode === 'login' ? 'ログイン' : 'アカウント作成'}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-6">
          忘却曲線 × AIで、あなたの学習を最適化
        </p>
      </div>
    </div>
  );
}
