import Sidebar from '@/components/Sidebar';
import ChatInterface from '@/components/ChatInterface';

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <ChatInterface conversationId={id} />
    </div>
  );
}
