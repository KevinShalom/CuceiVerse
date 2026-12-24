import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { RateLimitService } from '../security/rate-limit.service';
import { AssistantService } from './assistant.service';
import { AssistantChatDto } from './dto/assistant-chat.dto';

type AuthenticatedRequest = Request & {
  user: {
    id: string;
    siiauCode: string;
  };
};

@Controller('assistant')
@UseGuards(AuthGuard('jwt'))
export class AssistantController {
  constructor(
    private readonly assistantService: AssistantService,
    private readonly rateLimit: RateLimitService,
  ) {}

  @Post('chat')
  async chat(@Req() req: AuthenticatedRequest, @Body() dto: AssistantChatDto) {
    this.rateLimit.limitAssistant(req.user.id);
    return this.assistantService.chat(
      { id: req.user.id, siiauCode: req.user.siiauCode },
      dto,
    );
  }
}
