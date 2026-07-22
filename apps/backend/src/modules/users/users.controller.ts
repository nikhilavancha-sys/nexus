import { Controller, Get, Patch, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Users & Profiles')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile and skills' })
  async me(@CurrentUser('id') userId: string) {
    return this.usersService.getCurrentUser(userId);
  }

  @Public()
  @Get(':username')
  @ApiOperation({ summary: 'Get public solver profile by username' })
  async getPublicProfile(@Param('username') username: string) {
    return this.usersService.getPublicProfile(username);
  }

  @ApiBearerAuth()
  @Patch('me')
  @ApiOperation({ summary: 'Update user profile' })
  async updateProfile(
    @CurrentUser('id') userId: string,
    @Body() body: { headline?: string; bio?: string; githubUsername?: string; websiteUrl?: string },
  ) {
    return this.usersService.updateProfile(userId, body);
  }
}
