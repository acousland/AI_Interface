'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface Conversation {
  id: string;
  title: string;
  created_at: number;
  updated_at: number;
}

export default function Sidebar() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    loadConversations();

    // Listen for custom event when new conversation is created
    const handleConversationCreated = () => {
      loadConversations();
    };

    window.addEventListener('conversationCreated', handleConversationCreated);

    // Cleanup event listener on unmount
    return () => {
      window.removeEventListener('conversationCreated', handleConversationCreated);
    };
  }, []);

  const loadConversations = async () => {
    try {
      const response = await fetch('/api/conversations');
      const data = await response.json();
      setConversations(data.conversations);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const createNewConversation = async () => {
    if (isCreating) return;
    setIsCreating(true);

    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Conversation' }),
      });
      const data = await response.json();

      await loadConversations();

      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('conversationCreated'));

      router.push(`/chat/${data.conversation.id}`);
    } catch (error) {
      console.error('Failed to create conversation:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm('Delete this conversation?')) return;

    try {
      await fetch(`/api/conversations?id=${id}`, {
        method: 'DELETE',
      });
      await loadConversations();

      if (pathname === `/chat/${id}`) {
        router.push('/');
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  return (
    <div
      style={{
        width: 'var(--sidebar-width)',
        height: '100vh',
        backgroundColor: '#f7f7f8',
        borderRight: '1px solid #e5e5e5',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        left: 0,
        top: 0,
      }}
    >
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid #e5e5e5',
        }}
      >
        <button
          onClick={createNewConversation}
          disabled={isCreating}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#2d2d2d',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: isCreating ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            opacity: isCreating ? 0.6 : 1,
          }}
        >
          {isCreating ? 'Creating...' : '+ New Chat'}
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '8px',
        }}
      >
        {conversations.map((conv) => {
          const isActive = pathname === `/chat/${conv.id}`;
          return (
            <Link
              key={conv.id}
              href={`/chat/${conv.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                marginBottom: '4px',
                borderRadius: '6px',
                textDecoration: 'none',
                color: '#1f1f1f',
                backgroundColor: isActive ? '#e5e5e5' : 'transparent',
                fontSize: '14px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = '#ececec';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                }
              }}
            >
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1,
                }}
              >
                {conv.title}
              </span>
              <button
                onClick={(e) => deleteConversation(conv.id, e)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  fontSize: '18px',
                  color: '#666',
                  marginLeft: '8px',
                }}
                title="Delete conversation"
              >
                ×
              </button>
            </Link>
          );
        })}
      </div>

      <div
        style={{
          padding: '16px',
          borderTop: '1px solid #e5e5e5',
        }}
      >
        <Link
          href="/settings"
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '10px 12px',
            borderRadius: '6px',
            textDecoration: 'none',
            color: '#1f1f1f',
            backgroundColor: pathname === '/settings' ? '#e5e5e5' : 'transparent',
            fontSize: '14px',
          }}
        >
          ⚙️ Settings
        </Link>
      </div>
    </div>
  );
}
