import { useTranslation } from 'react-i18next';
import { Chat } from '../../services/api';
import ChatItem from './ChatItem';

interface ChatListProps {
  chats: Chat[];
  onSelectChat: (chat: Chat) => void;
}

export default function ChatList({ chats, onSelectChat }: ChatListProps) {
  const { t } = useTranslation();

  if (chats.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <p className="text-lg font-medium">{t('chat.noChats')}</p>
        <p className="text-sm">{t('chat.noChatsHint')}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-700">
      {chats.map((chat) => (
        <ChatItem key={chat.id} chat={chat} onClick={() => onSelectChat(chat)} />
      ))}
    </div>
  );
}
