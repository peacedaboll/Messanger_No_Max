import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useChatStore } from '../../store/chat.store';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { sendMessage } from '../../services/socket';

export default function ChatWindow() {
  const { t } = useTranslation();
  const { chatId } = useParams<{ chatId: string }>();
  const currentChat = useChatStore((state) => state.currentChat);
  const messages = useChatStore((state) => state.messages);
  const loadMessages = useChatStore((state) => state.loadMessages);
  const setCurrentChat = useChatStore((state) => state.setCurrentChat);
  const chats = useChatStore((state) => state.chats);

  useEffect(() => {
    if (chatId) {
      const chat = chats.find((c) => c.id === chatId);
      if (chat) {
        setCurrentChat(chat);
        loadMessages(chatId);
      }
    }
  }, [chatId, chats, setCurrentChat, loadMessages]);

  const handleSendMessage = async (content: string, type?: string, fileUrl?: string) => {
    if (!chatId) return;
    try {
      await sendMessage(chatId, content, type, fileUrl);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  if (!currentChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="text-center">
          <svg
            className="w-24 h-24 mx-auto text-gray-300 dark:text-gray-600 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <h2 className="text-xl font-medium text-gray-600 dark:text-gray-300">{t('chat.selectChat')}</h2>
          <p className="text-gray-500 dark:text-gray-400">{t('chat.selectChatHint')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 transition-colors">
      <ChatHeader chat={currentChat} />
      <MessageList messages={messages} />
      <MessageInput
        chatId={chatId || ''}
        onSend={handleSendMessage}
      />
    </div>
  );
}
