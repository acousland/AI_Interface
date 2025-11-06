import Sidebar from '@/components/Sidebar';
import ChatInterface from '@/components/ChatInterface';

export default function ChatPage({ params }: { params: { id: string } }) {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <ChatInterface conversationId={params.id} />
    </div>
  );
}
