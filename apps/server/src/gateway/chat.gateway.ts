import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../modules/users/users.service';
import { ChatsService } from '../modules/chats/chats.service';
import { MessagesService } from '../modules/messages/messages.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  validateMessageContent,
  validateMessageId,
} from '../common/utils/validate-message';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, Set<string>>();

  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
    private chatsService: ChatsService,
    private messagesService: MessagesService,
    private prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      const userId = payload.sub;

      client.data.userId = userId;

      const existing = this.userSockets.get(userId);
      if (existing) {
        existing.add(client.id);
      } else {
        this.userSockets.set(userId, new Set([client.id]));
        await this.usersService.updateOnlineStatus(userId, true);

        const memberChats = await this.prisma.chatMember.findMany({
          where: { userId },
          select: { chatId: true },
        });
        const chatIds = memberChats.map((cm) => cm.chatId);
        for (const chatId of chatIds) {
          this.server.to(`chat:${chatId}`).emit('user:online', { userId });
        }
      }

      console.log(`User connected: ${userId} (socket: ${client.id})`);
    } catch (error) {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.userSockets.delete(userId);
          await this.usersService.updateOnlineStatus(userId, false);

          const memberChats = await this.prisma.chatMember.findMany({
            where: { userId },
            select: { chatId: true },
          });
          const chatIds = memberChats.map((cm) => cm.chatId);
          for (const chatId of chatIds) {
            this.server.to(`chat:${chatId}`).emit('user:offline', { userId });
          }
        }
      }
      console.log(`User disconnected: ${userId} (socket: ${client.id})`);
    }
  }

  @SubscribeMessage('chat:join')
  async handleChatJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = client.data.userId;
    const isMember = await this.chatsService.isMember(data.chatId, userId);

    if (isMember) {
      client.join(`chat:${data.chatId}`);
    }
  }

  @SubscribeMessage('chat:leave')
  handleChatLeave(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    client.leave(`chat:${data.chatId}`);
  }

  @SubscribeMessage('message:send')
  async handleMessageSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string; content: string; type?: string; fileUrl?: string },
  ) {
    const userId = client.data.userId;
    const content = validateMessageContent(data.content);
    const isMember = await this.chatsService.isMember(data.chatId, userId);

    if (!isMember) {
      return { error: 'Not a member of this chat' };
    }

    const message = await this.messagesService.create(
      data.chatId,
      userId,
      content,
      data.type,
      data.fileUrl,
    );

    this.server.to(`chat:${data.chatId}`).emit('message:new', message);

    return message;
  }

  @SubscribeMessage('message:edit')
  async handleMessageEdit(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageId: string; content: string },
  ) {
    const userId = client.data.userId;
    const messageId = validateMessageId(data.messageId);
    const content = validateMessageContent(data.content);
    const message = await this.messagesService.update(
      messageId,
      userId,
      content,
    );

    this.server.to(`chat:${message.chatId}`).emit('message:updated', message);

    return message;
  }

  @SubscribeMessage('message:delete')
  async handleMessageDelete(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageId: string },
  ) {
    const userId = client.data.userId;
    const messageId = validateMessageId(data.messageId);
    const message = await this.messagesService.findById(messageId);
    const result = await this.messagesService.delete(messageId, userId);

    this.server.to(`chat:${message.chatId}`).emit('message:deleted', result);

    return result;
  }

  @SubscribeMessage('typing:start')
  handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = client.data.userId;
    client.to(`chat:${data.chatId}`).emit('typing:started', {
      userId,
      chatId: data.chatId,
    });
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = client.data.userId;
    client.to(`chat:${data.chatId}`).emit('typing:stopped', {
      userId,
      chatId: data.chatId,
    });
  }
}
