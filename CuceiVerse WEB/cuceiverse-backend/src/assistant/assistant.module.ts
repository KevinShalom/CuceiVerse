import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { MapaModule } from '../mapa/mapa.module';
import { SiiauModule } from '../siiau/siiau.module';
import { OfferModule } from '../offer/offer.module';
import { AssistantController } from './assistant.controller';
import { AssistantService } from './assistant.service';
import { KnowledgeService } from './local-ai/knowledge.service';
import { OllamaClient } from './local-ai/ollama.client';
import { OpenQuestionService } from './local-ai/open-question.service';
import { NlpService } from './nlp.service';

@Module({
  imports: [PrismaModule, MapaModule, SiiauModule, OfferModule],
  controllers: [AssistantController],
  providers: [
    AssistantService,
    NlpService,
    OllamaClient,
    KnowledgeService,
    OpenQuestionService,
  ],
  exports: [AssistantService, NlpService],
})
export class AssistantModule {}
