import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GenerateSeoDto } from './dto/generate-seo.dto';
import {
  EmptyFlowiseResponseError,
  FlowiseConfigurationError,
  FlowiseRequestError,
  FlowiseTimeoutError,
} from './errors';
import { extractFlowiseAnswer, parseSeoResult } from './seo-result.parser';
import { FlowisePredictionPayload, SeoDescription } from './types';

type TokenHandler = (token: string) => void;

@Injectable()
export class FlowiseService {
  private readonly baseUrl: string;
  private readonly chatflowId?: string;
  private readonly apiKey?: string;
  private readonly timeoutMs: number;
  private readonly flowiseStreaming: boolean;
  private readonly mockMode: boolean;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.readBaseUrl();
    this.chatflowId = this.configService.get<string>('FLOWISE_CHATFLOW_ID');
    this.apiKey = this.configService.get<string>('FLOWISE_API_KEY');
    this.timeoutMs = this.readNumber('FLOWISE_TIMEOUT_MS', 30000);
    this.flowiseStreaming = this.readBoolean('FLOWISE_STREAMING', false);
    this.mockMode = this.readBoolean('FLOWISE_MOCK', false);
  }

  async generateSeo(dto: GenerateSeoDto, onToken?: TokenHandler): Promise<SeoDescription> {
    if (this.mockMode) {
      return this.generateMockSeo(dto, onToken);
    }

    if (!this.chatflowId || this.chatflowId === 'replace-with-your-chatflow-id') {
      throw new FlowiseConfigurationError('FLOWISE_CHATFLOW_ID is not set');
    }

    const payload = this.createPredictionPayload(dto, Boolean(onToken) && this.flowiseStreaming);
    const response = await this.callPredictionApi(payload, onToken);
    const answer = extractFlowiseAnswer(response);

    return parseSeoResult(answer);
  }

  private async callPredictionApi(
    payload: FlowisePredictionPayload,
    onToken?: TokenHandler,
  ): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(this.predictionUrl(), {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const details = await response.text().catch(() => '');
        throw new FlowiseRequestError(
          `Flowise returned ${response.status}${details ? `: ${details}` : ''}`,
        );
      }

      if (payload.streaming) {
        return await this.readEventStream(response, onToken);
      }

      return await this.readRegularResponse(response);
    } catch (error) {
      if (error instanceof FlowiseRequestError) {
        throw error;
      }

      if (error instanceof EmptyFlowiseResponseError) {
        throw error;
      }

      if (isAbortError(error)) {
        throw new FlowiseTimeoutError(`Flowise request exceeded ${this.timeoutMs}ms`);
      }

      throw new FlowiseRequestError(error instanceof Error ? error.message : 'Flowise request failed');
    } finally {
      clearTimeout(timeout);
    }
  }

  private async readRegularResponse(response: Response): Promise<unknown> {
    const contentType = response.headers.get('content-type') ?? '';

    if (contentType.includes('application/json')) {
      return response.json();
    }

    const text = await response.text();
    if (!text.trim()) {
      throw new EmptyFlowiseResponseError();
    }

    return text;
  }

  private async readEventStream(response: Response, onToken?: TokenHandler): Promise<string> {
    if (!response.body) {
      throw new EmptyFlowiseResponseError('Flowise returned an empty stream');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let answer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split(/\r?\n\r?\n/);
      buffer = parts.pop() ?? '';

      for (const part of parts) {
        const event = this.parseSseEvent(part);

        if (event.event === 'error') {
          throw new FlowiseRequestError(event.data || 'Flowise stream returned an error');
        }

        const token = this.extractToken(event);
        if (token) {
          answer += token;
          onToken?.(token);
        }
      }
    }

    const tail = this.parseSseEvent(buffer);
    const tailToken = this.extractToken(tail);
    if (tailToken) {
      answer += tailToken;
      onToken?.(tailToken);
    }

    if (!answer.trim()) {
      throw new EmptyFlowiseResponseError();
    }

    return answer;
  }

  private parseSseEvent(chunk: string): { event: string; data: string } {
    const lines = chunk.split(/\r?\n/);
    const data: string[] = [];
    let event = 'message';

    for (const line of lines) {
      if (line.startsWith('event:')) {
        event = line.slice('event:'.length).trim();
      }

      if (line.startsWith('data:')) {
        data.push(line.slice('data:'.length).trimStart());
      }
    }

    return { event, data: data.join('\n') };
  }

  private extractToken(event: { event: string; data: string }): string {
    if (!event.data || event.data === '[DONE]') {
      return '';
    }

    if (event.event === 'token' || event.event === 'message') {
      return this.extractDataValue(event.data);
    }

    return '';
  }

  private extractDataValue(value: string): string {
    try {
      const parsed = JSON.parse(value) as { event?: string; data?: unknown };
      if (parsed.event === 'token' && typeof parsed.data === 'string') {
        return parsed.data;
      }
    } catch {
      return value;
    }

    return value;
  }

  private createPredictionPayload(dto: GenerateSeoDto, streaming: boolean): FlowisePredictionPayload {
    const keywords = dto.keywords.join(', ');

    return {
      question: [
        `product_name: ${dto.product_name}`,
        `category: ${dto.category}`,
        `keywords: ${keywords}`,
      ].join('\n'),
      streaming,
      overrideConfig: {
        vars: {
          product_name: dto.product_name,
          category: dto.category,
          keywords,
        },
      },
    };
  }

  private predictionUrl(): string {
    return `${this.baseUrl}/api/v1/prediction/${this.chatflowId}`;
  }

  private headers(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    return headers;
  }

  private readBaseUrl(): string {
    const baseUrl = this.configService.get<string>('FLOWISE_BASE_URL') ?? 'http://localhost:3000';
    return baseUrl.replace(/\/+$/, '');
  }

  private generateMockSeo(dto: GenerateSeoDto, onToken?: TokenHandler): SeoDescription {
    const mainKeyword = dto.keywords[0] ?? dto.product_name;
    const title = limitText(`${dto.product_name} - купить онлайн`, 60);
    const meta = limitText(
      `${dto.product_name} в категории ${dto.category}: ${mainKeyword}, удобный выбор и быстрый заказ.`,
      160,
    );

    const result: SeoDescription = {
      title,
      meta_description: meta,
      h1: limitText(dto.product_name, 120),
      description: `${dto.product_name} подойдет для покупателей, которые ищут товар в категории "${dto.category}". Описание учитывает ключевые запросы: ${dto.keywords.join(', ')}.`,
      bullets: [
        `Подходит для категории "${dto.category}"`,
        `Учитывает запрос "${mainKeyword}"`,
        'Готово для карточки товара',
      ],
    };

    if (this.flowiseStreaming) {
      onToken?.(JSON.stringify(result));
    }

    return result;
  }

  private readNumber(key: string, fallback: number): number {
    const value = this.configService.get<number | string>(key);
    return value === undefined ? fallback : Number(value);
  }

  private readBoolean(key: string, fallback: boolean): boolean {
    const value = this.configService.get<boolean | string>(key);
    if (value === undefined) {
      return fallback;
    }

    return value === true || value === 'true';
  }
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function limitText(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 3).trimEnd()}...`;
}
