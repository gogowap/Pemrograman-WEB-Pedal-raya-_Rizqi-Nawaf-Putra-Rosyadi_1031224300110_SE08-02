import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { CreateRouteDraftDto } from './dto/create-route-draft.dto.js';
import { ChatDto } from './dto/chat.dto.js';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('route-draft')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  createRouteDraft(@Body() dto: CreateRouteDraftDto) {
    return this.aiService.createRouteDraft(dto.prompt);
  }

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  chat(@Body() dto: ChatDto) {
    return this.aiService.createChatReply(dto.question, dto.history ?? []);
  }
}
