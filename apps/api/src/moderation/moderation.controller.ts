import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SuggestModerationDto } from './moderation.dto';
import { ModerationService } from './moderation.service';

@Controller('moderation')
@UseGuards(JwtAuthGuard)
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  @Post('suggest')
  suggest(@Body() dto: SuggestModerationDto) {
    return this.moderationService.suggest(dto.content);
  }
}
