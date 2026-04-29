import { describe, expect, it } from 'vitest';
import { EmptyFlowiseResponseError, InvalidFlowiseJsonError } from '../src/seo/errors';
import { extractFlowiseAnswer, parseSeoResult } from '../src/seo/seo-result.parser';

const validSeoResult = {
  title: 'Кроссовки Nike Air Max - купить онлайн',
  meta_description: 'Кроссовки Nike Air Max для города и спорта. Удобная посадка, легкая подошва и быстрый заказ онлайн.',
  h1: 'Кроссовки Nike Air Max',
  description: 'Легкие кроссовки для повседневной носки и активного дня.',
  bullets: ['Удобная амортизация', 'Дышащий верх', 'Подходят для города'],
};

describe('seo result parser', () => {
  it('reads Flowise structured json field', () => {
    expect(extractFlowiseAnswer({ json: validSeoResult })).toEqual(validSeoResult);
  });

  it('parses plain JSON text', () => {
    expect(parseSeoResult(JSON.stringify(validSeoResult))).toEqual(validSeoResult);
  });

  it('parses JSON wrapped in a markdown fence', () => {
    const result = parseSeoResult(`\`\`\`json\n${JSON.stringify(validSeoResult)}\n\`\`\``);

    expect(result.title).toBe(validSeoResult.title);
    expect(result.bullets).toHaveLength(3);
  });

  it('rejects empty LLM output', () => {
    expect(() => parseSeoResult('   ')).toThrow(EmptyFlowiseResponseError);
  });

  it('rejects broken JSON', () => {
    expect(() => parseSeoResult('{ title: "bad json" }')).toThrow(InvalidFlowiseJsonError);
  });

  it('rejects JSON with a wrong bullets shape', () => {
    expect(() => parseSeoResult({ ...validSeoResult, bullets: 'fast, light' })).toThrow(
      InvalidFlowiseJsonError,
    );
  });

  it('rejects SEO fields that exceed the expected length', () => {
    expect(() => parseSeoResult({ ...validSeoResult, title: 'x'.repeat(61) })).toThrow(
      InvalidFlowiseJsonError,
    );
  });

  it('requires 3-5 bullet items', () => {
    expect(() => parseSeoResult({ ...validSeoResult, bullets: ['one', 'two'] })).toThrow(
      InvalidFlowiseJsonError,
    );
  });
});
