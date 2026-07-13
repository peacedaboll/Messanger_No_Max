import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('search')
  search(@Query('q') query: string, @Request() req) {
    return this.usersService.search(query, req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findById(id).then((user) => {
      if (!user) return null;
      const { passwordHash, email, ...safeUser } = user;
      return safeUser;
    });
  }
}
