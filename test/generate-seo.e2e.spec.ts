import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AddressInfo } from 'net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const originalEnv = { ...process.env };

describe('POST /api/generate-seo', () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    process.env.FLOWISE_MOCK = 'true';
    process.env.FLOWISE_STREAMING = 'false';
    delete process.env.FLOWISE_CHATFLOW_ID;

    const { AppModule } = await import('../src/app.module');
    app = await NestFactory.create(AppModule, { logger: false });
    app.useGlobalPipes(
      new ValidationPipe({
        forbidNonWhitelisted: true,
        transform: true,
        whitelist: true,
      }),
    );

    await app.listen(0);
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 30000);

  afterAll(async () => {
    await app?.close();
    restoreEnv();
  });

  it('returns a valid SSE result in mock mode', async () => {
    const response = await fetch(`${baseUrl}/api/generate-seo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_name: 'Кроссовки Nike Air Max',
        category: 'Обувь',
        keywords: ['кроссовки', 'nike', 'мужская обувь'],
      }),
    });

    const events = parseSseEvents(await response.text());

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/event-stream');
    expect(events[0]).toEqual({ event: 'start', data: { ok: true } });
    expect(events.at(-1)?.event).toBe('done');
    expect(events.at(-1)?.data).toMatchObject({
      h1: 'Кроссовки Nike Air Max',
      bullets: expect.arrayContaining(['Готово для карточки товара']),
    });
  });

  it('normalizes comma-separated keywords', async () => {
    const response = await fetch(`${baseUrl}/api/generate-seo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_name: 'Настольная лампа',
        category: 'Освещение',
        keywords: 'лампа, светильник, рабочий стол',
      }),
    });

    const events = parseSseEvents(await response.text());
    const done = events.find((event) => event.event === 'done');

    expect(response.status).toBe(200);
    expect(done?.data.description).toContain('лампа, светильник, рабочий стол');
  });

  it('rejects invalid request body before opening SSE stream', async () => {
    const response = await fetch(`${baseUrl}/api/generate-seo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_name: '',
        category: 'Обувь',
        keywords: [],
      }),
    });

    expect(response.status).toBe(400);
    expect(response.headers.get('content-type')).toContain('application/json');
  });

  it('serves clickable demo page and health check', async () => {
    const page = await fetch(`${baseUrl}/`);
    const html = await page.text();
    const health = await fetch(`${baseUrl}/health`);

    expect(page.status).toBe(200);
    expect(page.headers.get('content-type')).toContain('text/html');
    expect(html).toContain('SEO Description Generator');
    expect(html).toContain('/api/generate-seo');
    expect(html).toContain('/docs');
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ status: 'ok' });
  });
});

function parseSseEvents(body: string): Array<{ event: string; data: unknown }> {
  return body
    .trim()
    .split(/\r?\n\r?\n/)
    .filter(Boolean)
    .map((chunk) => {
      const eventLine = chunk.split(/\r?\n/).find((line) => line.startsWith('event:'));
      const dataLine = chunk.split(/\r?\n/).find((line) => line.startsWith('data:'));

      return {
        event: eventLine?.slice('event:'.length).trim() ?? 'message',
        data: dataLine ? JSON.parse(dataLine.slice('data:'.length).trim()) : null,
      };
    });
}

function restoreEnv(): void {
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) {
      delete process.env[key];
    }
  }

  Object.assign(process.env, originalEnv);
}
