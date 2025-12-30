import { db } from '../db/schema';
import { ChatMessage, Conversation } from '../types';
import { randomUUID } from 'crypto';

export function createConversation(): string {
  const id = randomUUID();
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO conversations (id, createdAt, updatedAt)
    VALUES (?, ?, ?)
  `).run(id, now, now);
  
  return id;
}

export function getConversation(conversationId: string): Conversation | null {
  const row = db.prepare(`
    SELECT id, createdAt, updatedAt
    FROM conversations
    WHERE id = ?
  `).get(conversationId) as Conversation | undefined;
  
  return row || null;
}

export function addMessage(
  conversationId: string,
  sender: 'user' | 'ai',
  text: string
): ChatMessage {
  const id = randomUUID();
  const timestamp = new Date().toISOString();
  
  // Update conversation updatedAt
  db.prepare(`
    UPDATE conversations
    SET updatedAt = ?
    WHERE id = ?
  `).run(timestamp, conversationId);
  
  // Insert message
  db.prepare(`
    INSERT INTO messages (id, conversationId, sender, text, timestamp)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, conversationId, sender, text, timestamp);
  
  return {
    id,
    conversationId,
    sender,
    text,
    timestamp,
  };
}

export function getConversationHistory(
  conversationId: string,
  limit: number = 50
): ChatMessage[] {
  const rows = db.prepare(`
    SELECT id, conversationId, sender, text, timestamp
    FROM messages
    WHERE conversationId = ?
    ORDER BY timestamp ASC
    LIMIT ?
  `).all(conversationId, limit) as ChatMessage[];
  
  return rows;
}

