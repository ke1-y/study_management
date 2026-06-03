import { useState, useEffect } from 'react';
import { User, LogOut, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../stores/useStore';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileEditModal({ isOpen, onClose }: ProfileEditModalProps) {
  const { profile, user } = useStore();
  const { updateProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // モーダルを開いたとき、現在のユーザーネームをデフォルトにセット
  useEffect(() => {
    if (isOpen) {
      setUsername(profile?.username ?? '');
      setSaved(false);
      setError('');
    }
  }, [isOpen, profile?.username]);

  const handleSave = async () => {
    if (!username.trim()) {
      setError('ユーザー名を入力してください');
      return;
    }
    setLoading(true);
    setError('');

    const { error } = await updateProfile({ username: username.trim() });
    setLoading(false);

    if (error) {
      setError('保存に失敗しました。もう一度お試しください。');
    } else {
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 1000);
    }
  };

  const handleSignOut = async () => {
    onClose();
    await signOut();
    navigate('/auth');
  };

  const avatarLetter = (username || profile?.username || '?')[0].toUpperCase();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="プロフィール" size="sm">
      <div className="space-y-5">
        {/* アバター */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-primary-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-primary-200 dark:shadow-primary-900/40">
            {avatarLetter}
          </div>
        </div>

        {/* ユーザーネーム入力 */}
        <Input
          label="ユーザー名"
          type="text"
          placeholder="名前を入力してください"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          icon={<User size={16} />}
          autoComplete="name"
          maxLength={30}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
        />

        {/* メールアドレス（読み取り専用） */}
        {user?.email && (
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">メールアドレス</p>
            <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-2.5 truncate">
              {user.email}
            </p>
          </div>
        )}

        {error && (
          <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
        )}

        {/* 保存ボタン */}
        <Button
          className="w-full"
          onClick={handleSave}
          isLoading={loading}
          disabled={saved}
        >
          {saved ? (
            <span className="flex items-center justify-center gap-2">
              <Check size={16} />
              保存しました！
            </span>
          ) : (
            '保存する'
          )}
        </Button>

        {/* ログアウト */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 text-sm text-red-500 hover:text-red-600 dark:hover:text-red-400 py-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut size={16} />
            ログアウト
          </button>
        </div>
      </div>
    </Modal>
  );
}
