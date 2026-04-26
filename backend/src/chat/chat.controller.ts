import { Controller, Post, Get, Body, Req, Res, UseGuards } from '@nestjs/common';
import { IsString, MaxLength, IsOptional } from 'class-validator';
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthGuard } from '../auth/auth.guard';
import { AgentService } from '../agent/agent.service';
import { SessionsService } from '../sessions/sessions.service';

class ChatDto {
  @IsString() @MaxLength(4000) message: string;
  @IsOptional() @IsString() session_id?: string;
}

@Controller('api')
@UseGuards(AuthGuard)
export class ChatController {
  constructor(
    private readonly agent: AgentService,
    private readonly sessions: SessionsService,
  ) {}

  @Post('session/new')
  newSession() {
    return { session_id: uuidv4() };
  }

  @Post('chat')
  async chat(@Body() body: ChatDto, @Req() req: any, @Res() res: Response) {
    const sessionId = (body.session_id?.trim() || uuidv4()).replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64) || uuidv4();
    const user = req.user as { id: string; email: string };
    const title = body.message.slice(0, 60) + (body.message.length > 60 ? '…' : '');

    await this.sessions.upsertSession(sessionId, user.id, title);
    await this.sessions.saveMessage(sessionId, user.id, 'human', body.message);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Accel-Buffering', 'no');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const assistantParts: string[] = [];

    try {
      for await (const event of this.agent.stream(body.message, sessionId)) {
        if (event.type === 'text') assistantParts.push(event.content);
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    } catch (err: any) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Internal error' })}\n\n`);
    } finally {
      if (assistantParts.length) {
        const fullResponse = assistantParts.join('');
        await this.sessions.saveMessage(sessionId, user.id, 'assistant', fullResponse).catch(() => {});
        await this.sessions.upsertSession(sessionId, user.id, title).catch(() => {}); // bump updated_at
      }
      res.write('data: [DONE]\n\n');
      res.end();
    }
  }
}
