import { Controller, Get, Delete, Param, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { SessionsService } from './sessions.service';

@Controller('api')
@UseGuards(AuthGuard)
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @Get('sessions')
  listSessions(@Req() req: any) {
    return this.sessions.listSessions(req.user.id);
  }

  @Get('sessions/:sessionId/messages')
  getMessages(@Param('sessionId') sessionId: string, @Req() req: any) {
    return this.sessions.getMessages(sessionId, req.user.id);
  }

  @Delete('sessions/:sessionId')
  deleteSession(@Param('sessionId') sessionId: string, @Req() req: any) {
    return this.sessions.deleteSession(sessionId, req.user.id);
  }
}
