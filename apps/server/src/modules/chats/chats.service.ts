import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ChatsService {
  constructor(private prisma: PrismaService) {}

  async create(data: { name?: string; isGroup?: boolean; memberIds: string[] }) {
    const chat = await this.prisma.chat.create({
      data: {
        name: data.name,
        isGroup: data.isGroup || false,
        members: {
          create: data.memberIds.map((userId) => ({
            userId,
            role: 'member',
          })),
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
              },
            },
          },
        },
      },
    });
    return chat;
  }

  async findByUser(userId: string) {
    const chatMembers = await this.prisma.chatMember.findMany({
      where: { userId },
      include: {
        chat: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    avatar: true,
                    isOnline: true,
                    lastSeenAt: true,
                  },
                },
              },
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              include: {
                sender: {
                  select: {
                    id: true,
                    username: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        chat: {
          updatedAt: 'desc',
        },
      },
    });

    return chatMembers.map((cm) => cm.chat);
  }

  async findById(chatId: string, userId: string) {
    const chat = await this.prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
                lastSeenAt: true,
              },
            },
          },
        },
      },
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const isMember = chat.members.some((m) => m.userId === userId);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this chat');
    }

    return chat;
  }

  async addMember(chatId: string, userId: string, callerId: string) {
    const callerMember = await this.prisma.chatMember.findUnique({
      where: {
        userId_chatId: { userId: callerId, chatId },
      },
    });

    if (!callerMember || (callerMember.role !== 'admin' && callerMember.role !== 'owner')) {
      throw new ForbiddenException('Only admin or owner can add members');
    }

    return this.prisma.chatMember.create({
      data: {
        chatId,
        userId,
        role: 'member',
      },
    });
  }

  async removeMember(chatId: string, userId: string, callerId: string) {
    if (userId === callerId) {
      throw new ForbiddenException('You cannot remove yourself from a chat');
    }

    const callerMember = await this.prisma.chatMember.findUnique({
      where: {
        userId_chatId: { userId: callerId, chatId },
      },
    });

    if (!callerMember || (callerMember.role !== 'admin' && callerMember.role !== 'owner')) {
      throw new ForbiddenException('Only admin or owner can remove members');
    }

    return this.prisma.chatMember.delete({
      where: {
        userId_chatId: {
          userId,
          chatId,
        },
      },
    });
  }

  async isMember(chatId: string, userId: string): Promise<boolean> {
    const member = await this.prisma.chatMember.findUnique({
      where: {
        userId_chatId: {
          userId,
          chatId,
        },
      },
    });
    return !!member;
  }

  async findOrCreateDirect(currentUserId: string, otherUserId: string) {
    // Check if direct chat already exists
    const existingChats = await this.prisma.chat.findMany({
      where: {
        isGroup: false,
        AND: [
          { members: { some: { userId: currentUserId } } },
          { members: { some: { userId: otherUserId } } },
        ],
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
              },
            },
          },
        },
      },
    });

    if (existingChats.length > 0) {
      return existingChats[0];
    }

    return this.create({
      isGroup: false,
      memberIds: [currentUserId, otherUserId],
    });
  }
}
