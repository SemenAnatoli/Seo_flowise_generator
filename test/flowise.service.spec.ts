import { ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EmptyFlowiseResponseError,
  FlowiseConfigurationError,
  FlowiseRequestError,
  FlowiseTimeoutError,
  InvalidFlowiseJsonError,
} from '../src/seo/errors';
import { FlowiseService } from '../src/seo/flowise.service';

const dto = {
  product_name: 'Кроссовки Nike Air Max',
  category: 'Обувь',
  keywords: ['кроссовки', 'nike', 'мужская обувь'],
};

const seoResult = {
  title: 'Кроссовки Nike Air Max - купить онлайн',
  meta_description: 'Кроссовки Nike Air Max для города и спорта. Удобная посадка и быстрый заказ онлайн.',
  h1: 'Кроссовки Nike Air Max',
  description: 'Легкие кроссовки для повседневной носки и активного дня.',
  bullets: ['Удобная амортизация', 'Дышащий верх', 'Подходят для города'],
};

describe('FlowiseService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends product fields to Flowise and parses response', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ json: seoResult }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const service = new FlowiseService(configService());
    const result = await service.generateSeo(dto);

    expect(result).toEqual(seoResult);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/v1/prediction/test-chatflow',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('Кроссовки Nike Air Max'),
      }),
    );
  });

  it('fails early when chatflow id is missing', async () => {
    const service = new FlowiseService(configService({ FLOWISE_CHATFLOW_ID: undefined }));

    await expect(service.generateSeo(dto)).rejects.toThrow(FlowiseConfigurationError);
  });

  it('returns deterministic output in mock mode without Flowise config', async () => {
    const service = new FlowiseService(
      configService({
        FLOWISE_CHATFLOW_ID: undefined,
        FLOWISE_MOCK: 'true',
      }),
    );

    const result = await service.generateSeo(dto);

    expect(result.h1).toBe(dto.product_name);
    expect(result.bullets).toHaveLength(3);
  });

  it('maps non-2xx Flowise response to request error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('bad upstream', {
        status: 502,
      }),
    );

    const service = new FlowiseService(configService());

    await expect(service.generateSeo(dto)).rejects.toThrow(FlowiseRequestError);
  });

  it('rejects empty Flowise text response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('   ', {
        status: 200,
        headers: { 'content-type': 'text/plain' },
      }),
    );

    const service = new FlowiseService(configService());

    await expect(service.generateSeo(dto)).rejects.toThrow(EmptyFlowiseResponseError);
  });

  it('rejects invalid JSON returned by Flowise', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('{ title: "not json" }', {
        status: 200,
        headers: { 'content-type': 'text/plain' },
      }),
    );

    const service = new FlowiseService(configService());

    await expect(service.generateSeo(dto)).rejects.toThrow(InvalidFlowiseJsonError);
  });

  it('maps aborted fetch to timeout error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new DOMException('Aborted', 'AbortError'));

    const service = new FlowiseService(configService());

    await expect(service.generateSeo(dto)).rejects.toThrow(FlowiseTimeoutError);
  });

  it('reads Flowise token stream and validates final JSON', async () => {
    const chunks: string[] = [];
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode(
            `event: token\ndata: ${JSON.stringify({
              event: 'token',
              data: JSON.stringify(seoResult),
            })}\n\n`,
          ),
        );
        controller.close();
      },
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(stream, {
        status: 200,
        headers: { 'content-type': 'text/event-stream' },
      }),
    );

    const service = new FlowiseService(configService({ FLOWISE_STREAMING: 'true' }));
    const result = await service.generateSeo(dto, (token) => chunks.push(token));

    expect(result).toEqual(seoResult);
    expect(chunks.join('')).toBe(JSON.stringify(seoResult));
  });
});

function configService(overrides: Record<string, string | undefined> = {}): ConfigService {
  const values: Record<string, string | undefined> = {
    FLOWISE_BASE_URL: 'http://localhost:3000',
    FLOWISE_CHATFLOW_ID: 'test-chatflow',
    FLOWISE_TIMEOUT_MS: '30000',
    FLOWISE_STREAMING: 'false',
    FLOWISE_MOCK: 'false',
    ...overrides,
  };

  return {
    get: (key: string) => values[key],
  } as ConfigService;
}
