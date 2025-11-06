'use client';

import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  tool_calls?: string;
  tool_results?: string;
  created_at: number;
}

interface ChatInterfaceProps {
  conversationId: string;
}

export default function ChatInterface({ conversationId }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendAbortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const abortController = new AbortController();
    loadMessages(abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async (signal?: AbortSignal) => {
    try {
      const response = await fetch(`/api/conversations/${conversationId}`, {
        signal,
      });
      const data = await response.json();
      setMessages(data.messages);
    } catch (error) {
      // Ignore abort errors
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      console.error('Failed to load messages:', error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setIsLoading(true);

    // Abort any previous send request
    if (sendAbortControllerRef.current) {
      sendAbortControllerRef.current.abort();
    }

    // Create new AbortController for this request
    sendAbortControllerRef.current = new AbortController();
    const signal = sendAbortControllerRef.current.signal;

    // Optimistically add user message
    const tempUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      created_at: Date.now(),
    };
    setMessages((prev) => [...prev, tempUserMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: conversationId,
          message: userMessage,
        }),
        signal,
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();

      // Reload all messages to get the correct data from the server
      await loadMessages();
    } catch (error) {
      // Ignore abort errors
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
      sendAbortControllerRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e as any);
    }
  };

  const renderToolCalls = (toolCallsStr?: string, toolResultsStr?: string) => {
    if (!toolCallsStr) return null;

    try {
      const toolCalls = JSON.parse(toolCallsStr);
      const toolResults = toolResultsStr ? JSON.parse(toolResultsStr) : [];

      return (
        <div
          style={{
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#f8f9fa',
            borderRadius: '6px',
            fontSize: '13px',
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: '8px', color: '#666' }}>
            🔧 Tool Usage:
          </div>
          {toolCalls.map((call: any, idx: number) => (
            <div
              key={idx}
              style={{
                marginBottom: '8px',
                paddingBottom: '8px',
                borderBottom: idx < toolCalls.length - 1 ? '1px solid #e5e5e5' : 'none',
              }}
            >
              <div style={{ fontWeight: 500 }}>
                {call.name}({JSON.stringify(call.input)})
              </div>
              {toolResults[idx] && (
                <div
                  style={{
                    marginTop: '4px',
                    color: '#666',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                  }}
                >
                  → {toolResults[idx].content}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    } catch (error) {
      return null;
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        marginLeft: 'var(--sidebar-width)',
      }}
    >
      {/* Messages area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          maxWidth: '900px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        {messages.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#666',
            }}
          >
            <h1 style={{ fontSize: '32px', marginBottom: '16px' }}>AI Chat Interface</h1>
            <p>Start a conversation by typing a message below</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              style={{
                marginBottom: '24px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: '8px',
                  color: message.role === 'user' ? '#0969da' : '#2d2d2d',
                }}
              >
                {message.role === 'user' ? 'You' : 'Assistant'}
              </div>
              <div
                style={{
                  backgroundColor: message.role === 'user' ? '#f6f8fa' : 'transparent',
                  padding: message.role === 'user' ? '16px' : '0',
                  borderRadius: '8px',
                }}
              >
                <ReactMarkdown
                  className="markdown"
                  components={{
                    code({ node, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      const inline = props.inline;
                      return !inline && match ? (
                        <SyntaxHighlighter
                          style={vscDarkPlus as any}
                          language={match[1]}
                          PreTag="div"
                          {...props}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      ) : (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
                {renderToolCalls(message.tool_calls, message.tool_results)}
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div
            style={{
              marginBottom: '24px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: '8px', color: '#2d2d2d' }}>
              Assistant
            </div>
            <div style={{ color: '#666' }}>Thinking...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div
        style={{
          borderTop: '1px solid #e5e5e5',
          padding: '16px 24px',
          backgroundColor: 'white',
        }}
      >
        <form
          onSubmit={sendMessage}
          style={{
            maxWidth: '900px',
            margin: '0 auto',
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-end',
            }}
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Send a message..."
              disabled={isLoading}
              style={{
                flex: 1,
                padding: '12px',
                border: '1px solid #d0d0d0',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'inherit',
                resize: 'none',
                minHeight: '52px',
                maxHeight: '200px',
                outline: 'none',
              }}
              rows={1}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = target.scrollHeight + 'px';
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              style={{
                padding: '12px 24px',
                backgroundColor: !input.trim() || isLoading ? '#ccc' : '#2d2d2d',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: !input.trim() || isLoading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                height: '52px',
              }}
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
