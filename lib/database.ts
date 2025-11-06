import Database from 'better-sqlite3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const dbPath = path.join(process.cwd(), 'conversations.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    tool_calls TEXT,
    tool_results TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
  CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);
`);

export interface Conversation {
  id: string;
  title: string;
  created_at: number;
  updated_at: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  tool_calls?: string;
  tool_results?: string;
  created_at: number;
}

export interface Setting {
  key: string;
  value: string;
}

// Conversation operations
export function createConversation(title: string = 'New Conversation'): Conversation {
  const id = uuidv4();
  const now = Date.now();

  const stmt = db.prepare(
    'INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)'
  );
  stmt.run(id, title, now, now);

  return { id, title, created_at: now, updated_at: now };
}

export function getConversation(id: string): Conversation | undefined {
  const stmt = db.prepare('SELECT * FROM conversations WHERE id = ?');
  return stmt.get(id) as Conversation | undefined;
}

export function getAllConversations(): Conversation[] {
  const stmt = db.prepare('SELECT * FROM conversations ORDER BY updated_at DESC');
  return stmt.all() as Conversation[];
}

export function updateConversationTitle(id: string, title: string): void {
  const stmt = db.prepare('UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?');
  stmt.run(title, Date.now(), id);
}

export function deleteConversation(id: string): void {
  const stmt = db.prepare('DELETE FROM conversations WHERE id = ?');
  stmt.run(id);
}

export function updateConversationTimestamp(id: string): void {
  const stmt = db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?');
  stmt.run(Date.now(), id);
}

// Message operations
export function createMessage(
  conversation_id: string,
  role: 'user' | 'assistant' | 'system',
  content: string,
  tool_calls?: any,
  tool_results?: any
): Message {
  const id = uuidv4();
  const now = Date.now();

  const stmt = db.prepare(
    'INSERT INTO messages (id, conversation_id, role, content, tool_calls, tool_results, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  stmt.run(
    id,
    conversation_id,
    role,
    content,
    tool_calls ? JSON.stringify(tool_calls) : null,
    tool_results ? JSON.stringify(tool_results) : null,
    now
  );

  updateConversationTimestamp(conversation_id);

  return {
    id,
    conversation_id,
    role,
    content,
    tool_calls: tool_calls ? JSON.stringify(tool_calls) : undefined,
    tool_results: tool_results ? JSON.stringify(tool_results) : undefined,
    created_at: now,
  };
}

export function getMessages(conversation_id: string): Message[] {
  const stmt = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC');
  return stmt.all(conversation_id) as Message[];
}

// Settings operations
export function getSetting(key: string): string | undefined {
  const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
  const result = stmt.get(key) as { value: string } | undefined;
  return result?.value;
}

export function setSetting(key: string, value: string): void {
  const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  stmt.run(key, value);
}

// Initialize default settings
if (!getSetting('ai_provider')) {
  setSetting('ai_provider', 'anthropic');
  setSetting('anthropic_model', 'claude-3-5-sonnet-20241022');
  setSetting('openai_model', 'gpt-4-turbo-preview');
}

export default db;
