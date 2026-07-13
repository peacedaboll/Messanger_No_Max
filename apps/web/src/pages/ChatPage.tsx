import { useParams } from 'react-router-dom';
import ChatWindow from '../components/chat/ChatWindow';

export default function ChatPage() {
  const { chatId } = useParams<{ chatId: string }>();

  return (
    <div className="flex-1 flex flex-col">
      <ChatWindow key={chatId} />
    </div>
  );
}
