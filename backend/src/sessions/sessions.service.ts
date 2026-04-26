import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class SessionsService {
  constructor(private readonly db: DatabaseService) {}

  async listSessions(userId: string) {
    return this.db.query(
      `SELECT session_id, title, created_at, updated_at
       FROM chat_sessions
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [userId],
    );
  }

  async getMessages(sessionId: string, userId: string) {
    const session = await this.db.query(
      'SELECT 1 FROM chat_sessions WHERE session_id = $1 AND user_id = $2',
      [sessionId, userId],
    );
    if (!session.length) throw new NotFoundException('Session not found');

    return this.db.query(
      `SELECT role, content, created_at
       FROM chat_messages
       WHERE session_id = $1
       ORDER BY created_at ASC`,
      [sessionId],
    );
  }

  async deleteSession(sessionId: string, userId: string) {
    const rows = await this.db.query(
      'DELETE FROM chat_sessions WHERE session_id = $1 AND user_id = $2 RETURNING id',
      [sessionId, userId],
    );
    if (!rows.length) throw new NotFoundException('Session not found');
    return { deleted: true };
  }

  async upsertSession(sessionId: string, userId: string, title: string) {
    await this.db.query(
      `INSERT INTO chat_sessions (session_id, user_id, title)
       VALUES ($1, $2, $3)
       ON CONFLICT (session_id) DO UPDATE SET updated_at = NOW()`,
      [sessionId, userId, title],
    );
  }

  async saveMessage(sessionId: string, userId: string, role: 'human' | 'assistant', content: string) {
    await this.db.query(
      'INSERT INTO chat_messages (session_id, user_id, role, content) VALUES ($1, $2, $3, $4)',
      [sessionId, userId, role, content],
    );
  }
}
