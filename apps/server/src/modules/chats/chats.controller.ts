import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ChatsService } from './chats.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateChatDto } from './dto/create-chat.dto';

@Controller('chats')
@UseGuards(JwtAuthGuard)
export class ChatsController {
  constructor(private chatsService: ChatsService) {}

  @Post()
  async create(@Body() dto: CreateChatDto, @Request() req) {
    if (!dto.isGroup && dto.memberIds.length === 1) {
      return this.chatsService.findOrCreateDirect(req.user.id, dto.memberIds[0]);
    }
    return this.chatsService.create({
      ...dto,
      memberIds: [...new Set([...dto.memberIds, req.user.id])],
    });
  }

  @Get()
  findAll(@Request() req) {
    return this.chatsService.findByUser(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.chatsService.findById(id, req.user.id);
  }

  @Post(':id/members')
  addMember(
    @Param('id') id: string,
    @Body('userId') userId: string,
    @Request() req,
  ) {
    return this.chatsService.addMember(id, userId, req.user.id);
  }

  @Delete(':id/members/:userId')
  removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Request() req,
  ) {
    return this.chatsService.removeMember(id, userId, req.user.id);
  }
}
