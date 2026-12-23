import { Injectable, Logger } from '@nestjs/common';

export type LocalChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

/** Tras un fallo se deja de intentar un momento para no frenar cada mensaje. */
const RETRY_AFTER_MS = 30_000;

/**
 * Cliente del servidor local de Ollama. Ningun metodo lanza: si el modelo no
 * esta disponible devuelven null y el asistente sigue con sus respuestas fijas.
 */
@Injectable()
export class OllamaClient {
  private readonly logger = new Logger(OllamaClient.name);
  private readonly enabled = process.env.ASSISTANT_LLM_ENABLED !== 'false';
  private readonly baseUrl = (
    process.env.OLLAMA_URL ?? 'http://127.0.0.1:11434'
  ).replace(/\/+$/, '');
  private readonly chatModel = process.env.ASSISTANT_CHAT_MODEL ?? 'qwen3:8b';
  private readonly embedModel = process.env.ASSISTANT_EMBED_MODEL ?? 'bge-m3';
  private readonly timeoutMs =
    Number(process.env.ASSISTANT_LLM_TIMEOUT_MS) || 45_000;
  private readonly unavailableUntil = new Map<string, number>();

  async embed(input: string[]): Promise<number[][] | null> {
    const data = await this.post<{ embeddings?: number[][] }>(
      '/api/embed',
      this.embedModel,
      { input },
    );
    return data?.embeddings?.length === input.length ? data.embeddings : null;
  }

  async chat(messages: LocalChatMessage[]): Promise<string | null> {
    const data = await this.post<{ message?: { content?: string } }>(
      '/api/chat',
      this.chatModel,
      {
        messages,
        stream: false,
        think: false,
        keep_alive: '30m',
        options: { temperature: 0.2, num_ctx: 4096, num_predict: 350 },
      },
    );
    // Algunos modelos razonan en voz alta aunque se pida `think: false`.
    const content = data?.message?.content ?? '';
    const closed = content.split('</think>');
    if (closed.length > 1) return closed[closed.length - 1].trim() || null;
    if (/^(okay|ok,|let me|the user|<think>)/i.test(content.trim())) {
      this.logger.warn(
        `"${this.chatModel}" devolvio su razonamiento en vez de la respuesta. Usa un modelo que respete think: false, como qwen3:8b.`,
      );
      return null;
    }
    return content.trim() || null;
  }

  private async post<T>(
    path: string,
    model: string,
    body: Record<string, unknown>,
  ): Promise<T | null> {
    if (!this.enabled) return null;
    if (Date.now() < (this.unavailableUntil.get(model) ?? 0)) return null;

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, ...body }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!response.ok) {
        throw new Error(`${response.status} ${await response.text()}`);
      }
      return (await response.json()) as T;
    } catch (error) {
      this.unavailableUntil.set(model, Date.now() + RETRY_AFTER_MS);
      this.logger.warn(
        `Modelo local "${model}" no disponible: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return null;
    }
  }
}
