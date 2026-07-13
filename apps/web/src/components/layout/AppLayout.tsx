import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { useChatStore } from '../../store/chat.store';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const loadUser = useAuthStore((state) => state.loadUser);
  const fetchChats = useChatStore((state) => state.fetchChats);

  useEffect(() => {
    loadUser();
    fetchChats();
  }, [loadUser, fetchChats]);

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Sidebar />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}
