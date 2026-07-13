import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway';
import { AuthModule } from '../modules/auth/auth.module';
import { UsersModule } from '../modules/users/users.module';
import { ChatsModule } from '../modules/chats/chats.module';
import { MessagesModule } from '../modules/messages/messages.module';

@Module({
  imports: [AuthModule, UsersModule, ChatsModule, MessagesModule],
  providers: [ChatGateway],
})
export class GatewayModule {}
