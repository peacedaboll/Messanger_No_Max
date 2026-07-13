import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@Controller('chats/:chatId/messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post()
  create(
    @Param('chatId') chatId: string,
    @Body() dto: CreateMessageDto,
    @Request() req,
  ) {
    return this.messagesService.create(
      chatId,
      req.user.id,
      dto.content,
      dto.type,
      dto.fileUrl,
    );
  }

  @Get()
  findAll(
    @Param('chatId') chatId: string,
    @Query('cursor') cursor: string,
    @Query('limit') limit: string,
    @Request() req,
  ) {
    return this.messagesService.findByChat(
      chatId,
      req.user.id,
      cursor,
      limit ? parseInt(limit) : 50,
    );
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMessageDto,
    @Request() req,
  ) {
    return this.messagesService.update(id, req.user.id, dto.content);
  }

  @Delete(':id')
  delete(@Param('id') id: string, @Request() req) {
    return this.messagesService.delete(id, req.user.id);
  }
}
