import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { AuthModule } from '../auth/auth.module';
import { SessionsModule } from '../sessions/sessions.module';

@Module({
  imports: [AuthModule, SessionsModule],
  controllers: [ChatController],
})
export class ChatModule {}
