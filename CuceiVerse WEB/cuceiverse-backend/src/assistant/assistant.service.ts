import { Injectable, Optional } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { PathfindingService } from '../mapa/pathfinding.service';
import { SiiauSessionCacheService } from '../siiau/siiau-session-cache.service';
import { OfferService } from '../offer/offer.service';
import { NlpService } from './nlp.service';
import type {
  AssistantChatDto,
  AssistantChatResponse,
} from './dto/assistant-chat.dto';
import { handleAcademicIntent } from './assistant-academic';
import { handleAdministrativeIntent } from './assistant-administrative';
import {
  LocalClarificationPlanner,
  LocalReplyPolisher,
} from './assistant-conversation';
import {
  handleNavigationIntent,
  resolvePoiFromText,
} from './assistant-navigation';
import { handleOfferSearchIntent } from './assistant-offer';
import { handlePlatformIntent } from './assistant-platform';
import {
  isTramiteComparison,
  OpenQuestionService,
} from './local-ai/open-question.service';
import { isOutOfScope, OUT_OF_SCOPE_REPLY } from './local-ai/scope-guard';
import type { RankedKnowledge } from './local-ai/knowledge.service';
import type {
  AssistantPoiResolver,
  AssistantUser,
  ClarificationPlanner,
  IntentInterpreter,
  ReplyPolisher,
  SessionEntry,
} from './assistant.types';
import {
  buildAssistantContextState,
  buildVirtualMapLabel,
  clearPendingClarification,
  extractLocationFromMessage,
  isAdministrativeFollowUpMessage,
  isAdministrativeMessage,
  isOfferFollowUpMessage,
  looksLikeAcademicSearchMessage,
  looksLikeNavigationMessage,
  normalizeText,
  withResolvedContext,
} from './assistant.utils';

/** "materias virtuales" busca en la oferta; "como busco materias" es una duda. */
function isOfferQuery(normalizedMessage: string): boolean {
  return (
    /\b(materias?|clases?|profe\w*|oferta|horario de)\b/.test(
      normalizedMessage,
    ) && !/^(como|por que|donde (veo|busco))\b|\bno\b/.test(normalizedMessage)
  );
}

class LocalIntentInterpreter implements IntentInterpreter {
  constructor(private readonly nlpService: NlpService) {}

  async interpret(message: string) {
    return this.nlpService.process(message);
  }
}

@Injectable()
export class AssistantService {
  private readonly intentInterpreter: IntentInterpreter;
  private readonly clarificationPlanner: ClarificationPlanner;
  private readonly replyPolisher: ReplyPolisher;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pathfindingService: PathfindingService,
    private readonly siiauSessionCacheService: SiiauSessionCacheService,
    private readonly offerService: OfferService,
    private readonly nlpService: NlpService,
    @Optional() private readonly openQuestions?: OpenQuestionService,
  ) {
    this.intentInterpreter = new LocalIntentInterpreter(this.nlpService);
    this.clarificationPlanner = new LocalClarificationPlanner();
    this.replyPolisher = new LocalReplyPolisher();
  }

  private polish(response: AssistantChatResponse): AssistantChatResponse {
    return {
      ...response,
      reply: this.replyPolisher.polish(response.reply),
    };
  }

  async chat(
    user: AssistantUser,
    dto: AssistantChatDto,
  ): Promise<AssistantChatResponse> {
    if (isOutOfScope(normalizeText(dto.message))) {
      return {
        intent: 'general',
        reply: OUT_OF_SCOPE_REPLY,
        suggestions: [
          'Que clases tengo hoy?',
          'Como llego a Control Escolar?',
          'Necesito una constancia para beca',
        ],
        context: buildAssistantContextState(dto.context),
      };
    }

    const { fallback, ...response } = await this.route(user, dto);
    if (!fallback || !this.openQuestions) return response;
    // Una busqueda sin resultados ya es la respuesta: no hay que adivinar otra.
    if (fallback === 'weak' && isOfferQuery(normalizeText(dto.message))) {
      return response;
    }

    const answer = await this.openQuestions.answer({
      message: dto.message.trim(),
      history: dto.history,
      hits: await this.searchKnowledge(dto),
      snapshot: await this.readSnapshot(user.id),
      requireEvidence: fallback === 'weak',
    });
    return answer ? { ...response, ...answer } : response;
  }

  private async searchKnowledge(
    dto: AssistantChatDto,
  ): Promise<RankedKnowledge[]> {
    return (
      (await this.openQuestions?.search(dto.message.trim(), dto.history)) ?? []
    );
  }

  private async readSnapshot(
    userId: string,
  ): Promise<SessionEntry['snapshot']> {
    const session = (await this.siiauSessionCacheService.get(
      userId,
    )) as SessionEntry;
    return session.status === 'ready' ? session.snapshot : null;
  }

  /**
   * El clasificador siempre elige una intencion, aunque la pregunta no trate de
   * ninguna. Solo se obedece si el mensaje tambien trae una senal explicita.
   */
  private async isOpenQuestion(
    intent: string,
    normalizedMessage: string,
    dto: AssistantChatDto,
  ): Promise<boolean> {
    if (!this.openQuestions) return false;
    if (isTramiteComparison(normalizedMessage)) return true;
    if (isAdministrativeMessage(normalizedMessage)) return false;
    if (intent === 'administrative') {
      return !looksLikeAcademicSearchMessage(normalizedMessage);
    }
    if (
      intent === 'navigation' &&
      !looksLikeAcademicSearchMessage(normalizedMessage)
    ) {
      return (
        !extractLocationFromMessage(normalizedMessage) &&
        !buildVirtualMapLabel(normalizedMessage)
      );
    }
    if (isOfferQuery(normalizedMessage)) return false;
    const [top] = await this.searchKnowledge(dto);
    return Boolean(top?.confident && top.chunk.kind === 'platform');
  }

  private async route(
    user: AssistantUser,
    dto: AssistantChatDto,
  ): Promise<AssistantChatResponse> {
    let baseContext = buildAssistantContextState(dto.context);
    const originalMessage = dto.message.trim();
    let message = originalMessage;
    let normalizedMessage = normalizeText(message);
    let forcedIntent:
      | 'navigation'
      | 'administrative'
      | 'academic'
      | 'platform'
      | null = null;

    const clarificationDecision = this.clarificationPlanner.decide({
      message,
      normalizedMessage,
      context: baseContext,
    });

    if (clarificationDecision?.conversation_mode === 'clarify') {
      return this.polish({
        intent: clarificationDecision.intent,
        reply: clarificationDecision.reply,
        suggestions: clarificationDecision.suggestions,
        context: clarificationDecision.context,
      });
    }

    if (clarificationDecision?.conversation_mode === 'follow_up_resolution') {
      if (
        clarificationDecision.context.lastResolvedIntent === 'navigation' ||
        clarificationDecision.context.lastResolvedIntent === 'administrative' ||
        clarificationDecision.context.lastResolvedIntent === 'academic' ||
        clarificationDecision.context.lastResolvedIntent === 'platform'
      ) {
        forcedIntent = clarificationDecision.context.lastResolvedIntent;
      }
      baseContext = clarificationDecision.context;
      message = clarificationDecision.rewrittenMessage ?? message;
      normalizedMessage = normalizeText(message);
    } else if (clarificationDecision?.conversation_mode === 'direct_answer') {
      baseContext = clarificationDecision.context;
    }

    const nlpResult = await this.intentInterpreter.interpret(message);

    const poiResolver: AssistantPoiResolver = (text, context) =>
      resolvePoiFromText(text, context, this.prisma);

    if (
      baseContext.pendingDestinationPoiId &&
      extractLocationFromMessage(originalMessage)
    ) {
      const pendingLabel =
        baseContext.pendingDestinationLabel ?? originalMessage;
      const mergedPrompt = `como llego a ${pendingLabel} desde ${originalMessage}`;
      return this.polish(
        await handleNavigationIntent(mergedPrompt, baseContext, {
          prisma: this.prisma,
          pathfindingService: this.pathfindingService,
        }),
      );
    }

    if (
      forcedIntent === 'navigation' ||
      looksLikeNavigationMessage(normalizedMessage) ||
      (baseContext.pendingDestinationPoiId &&
        /^(ahi|alli|alli mismo|desde ahi|desde alli)$/i.test(normalizedMessage))
    ) {
      return this.polish(
        await handleNavigationIntent(message, baseContext, {
          prisma: this.prisma,
          pathfindingService: this.pathfindingService,
        }),
      );
    }

    if (
      forcedIntent === 'academic' ||
      isOfferFollowUpMessage(normalizedMessage, baseContext)
    ) {
      return this.polish(
        await handleOfferSearchIntent(nlpResult, message, baseContext, {
          offerService: this.offerService,
          resolvePoiFromText: poiResolver,
        }),
      );
    }

    if (
      forcedIntent === 'administrative' ||
      isAdministrativeFollowUpMessage(normalizedMessage, baseContext)
    ) {
      return this.polish(
        await handleAdministrativeIntent(
          message,
          normalizedMessage,
          baseContext,
          {
            resolvePoiFromText: poiResolver,
          },
        ),
      );
    }

    if (await this.isOpenQuestion(nlpResult.intent, normalizedMessage, dto)) {
      return this.polish(
        handlePlatformIntent(
          normalizedMessage,
          withResolvedContext(clearPendingClarification(baseContext), {
            intent: 'platform',
            userGoal: originalMessage,
          }),
        ),
      );
    }

    if (
      nlpResult.intent === 'academic_search' ||
      looksLikeAcademicSearchMessage(normalizedMessage)
    ) {
      return this.polish(
        await handleOfferSearchIntent(nlpResult, message, baseContext, {
          offerService: this.offerService,
          resolvePoiFromText: poiResolver,
        }),
      );
    }

    if (
      nlpResult.intent === 'administrative' ||
      isAdministrativeMessage(normalizedMessage)
    ) {
      return this.polish(
        await handleAdministrativeIntent(
          message,
          normalizedMessage,
          baseContext,
          {
            resolvePoiFromText: poiResolver,
          },
        ),
      );
    }

    if (nlpResult.intent === 'navigation') {
      return this.polish(
        await handleNavigationIntent(message, baseContext, {
          prisma: this.prisma,
          pathfindingService: this.pathfindingService,
        }),
      );
    }

    if (nlpResult.intent === 'platform') {
      return this.polish(
        handlePlatformIntent(
          normalizedMessage,
          withResolvedContext(clearPendingClarification(baseContext), {
            intent: 'platform',
            userGoal: originalMessage,
          }),
        ),
      );
    }

    return this.polish(
      await handleAcademicIntent(
        user.id,
        normalizedMessage,
        withResolvedContext(clearPendingClarification(baseContext), {
          intent: 'academic',
          userGoal: originalMessage,
        }),
        this.siiauSessionCacheService,
      ),
    );
  }
}
