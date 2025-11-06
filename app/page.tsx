'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function Home() {
  const router = useRouter();
  const hasCreatedRef = useRef(false);

  useEffect(() => {
    // Prevent multiple chat creations by using a ref guard
    if (hasCreatedRef.current) return;
    hasCreatedRef.current = true;

    // Create a new conversation and redirect to it
    const createAndRedirect = async () => {
      try {
        const response = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'New Conversation' }),
        });
        const data = await response.json();

        // Dispatch custom event to notify sidebar of new conversation
        window.dispatchEvent(new CustomEvent('conversationCreated'));

        router.push(`/chat/${data.conversation.id}`);
      } catch (error) {
        console.error('Failed to create conversation:', error);
        hasCreatedRef.current = false; // Reset on error to allow retry
      }
    };

    createAndRedirect();
  }, [router]);

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div
        style={{
          flex: 1,
          marginLeft: 'var(--sidebar-width)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
        }}
      >
        <div style={{ textAlign: 'center', color: '#666' }}>
          <h1>Loading...</h1>
        </div>
      </div>
    </div>
  );
}
