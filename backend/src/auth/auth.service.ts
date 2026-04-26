import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

const TOKEN_TTL_DAYS = 30;

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService) {}

  private hashToken(raw: string): string {
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  async register(email: string, password: string): Promise<string> {
    const passwordHash = await bcrypt.hash(password, 12);
    try {
      const rows = await this.db.query<{ id: string }>(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id',
        [email, passwordHash],
      );
      return this.createToken(rows[0].id);
    } catch (err: any) {
      if (err.code === '23505') throw new BadRequestException('Email already registered');
      throw err;
    }
  }

  async login(email: string, password: string): Promise<string> {
    const rows = await this.db.query<{ id: string; password_hash: string }>(
      'SELECT id, password_hash FROM users WHERE email = $1',
      [email],
    );
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.createToken(rows[0].id);
  }

  private async createToken(userId: string): Promise<string> {
    const raw = uuidv4().replace(/-/g, '') + uuidv4().replace(/-/g, '');
    const tokenHash = this.hashToken(raw);
    const expiresAt = new Date(Date.now() + TOKEN_TTL_DAYS * 86400_000);
    await this.db.query(
      'INSERT INTO api_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [userId, tokenHash, expiresAt],
    );
    return raw;
  }

  async validateToken(raw: string): Promise<{ id: string; email: string } | null> {
    const tokenHash = this.hashToken(raw);
    const rows = await this.db.query<{ id: string; email: string }>(
      `SELECT u.id, u.email
       FROM api_tokens t
       JOIN users u ON u.id = t.user_id
       WHERE t.token_hash = $1 AND t.expires_at > NOW()`,
      [tokenHash],
    );
    return rows[0] ?? null;
  }
}
