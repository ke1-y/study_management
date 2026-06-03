import { type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isStudyPage = location.pathname.startsWith('/study');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {!isStudyPage && <Header />}
      <main className={`flex-1 ${!isStudyPage ? 'pb-20' : ''}`}>{children}</main>
      {!isStudyPage && <BottomNav />}
    </div>
  );
}
