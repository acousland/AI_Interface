'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Create a new conversation and redirect to it
    const createAndRedirect = async () => {
      try {
        const response = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'New Conversation' }),
        });
        const data = await response.json();
        router.push(`/chat/${data.conversation.id}`);
      } catch (error) {
        console.error('Failed to create conversation:', error);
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
