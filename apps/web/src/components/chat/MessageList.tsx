import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { Message } from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

interface MessageListProps {
  messages: Message[];
}

export default function MessageList({ messages }: MessageListProps) {
  const { t } = useTranslation();
  const currentUser = useAuthStore((state) => state.user);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (date: string) => {
    return format(new Date(date), 'HH:mm');
  };

  const renderMessageContent = (message: Message) => {
    switch (message.type) {
      case 'image':
        return (
          <img
            src={message.fileUrl}
            alt="Image"
            className="max-w-xs rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => window.open(message.fileUrl, '_blank')}
          />
        );
      case 'audio':
        return (
          <audio controls src={message.fileUrl} className="max-w-xs" />
        );
      default:
        return <p className="break-words">{message.content}</p>;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          <p>{t('chat.noMessages')}</p>
        </div>
      ) : (
        messages.map((message) => {
          const isOwn = message.sender.id === currentUser?.id;

          return (
            <div
              key={message.id}
              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md ${
                  isOwn ? 'order-2' : 'order-1'
                }`}
              >
                {!isOwn && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 ml-1">
                    {message.sender.username}
                  </p>
                )}
                <div
                  className={`px-4 py-2 rounded-2xl ${
                    isOwn
                      ? 'bg-primary-500 text-white rounded-br-md'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-bl-md'
                  }`}
                >
                  {renderMessageContent(message)}
                </div>
                <div
                  className={`flex items-center gap-1 mt-1 ${
                    isOwn ? 'justify-end mr-1' : 'ml-1'
                  }`}
                >
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {formatTime(message.createdAt)}
                  </span>
                  {message.editedAt && (
                    <span className="text-xs text-gray-400 dark:text-gray-500">{t('chat.edited')}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
