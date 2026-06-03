import { Sun, Moon } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../../stores/useStore';
import { useEffect } from 'react';
import { ProfileEditModal } from '../profile/ProfileEditModal';

export function Header() {
  const { theme, toggleTheme, profile } = useStore();
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // アバターに表示する文字（ユーザーネームの頭文字）
  const avatarLetter = profile?.username
    ? profile.username[0].toUpperCase()
    : '?';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <span className="text-xl">🧠</span>
            <span className="font-bold text-gray-900 dark:text-white text-lg">StudyAI</span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              aria-label="テーマ切替"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Avatar button → プロフィール編集モーダルを開く */}
            <button
              onClick={() => setProfileOpen(true)}
              className="ml-1 w-8 h-8 rounded-full bg-primary-500 hover:bg-primary-600 active:scale-95 flex items-center justify-center text-white text-sm font-bold transition-all shadow-sm"
              aria-label="プロフィール編集"
            >
              {avatarLetter}
            </button>
          </div>
        </div>
      </header>

      <ProfileEditModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
    </>
  );
}
