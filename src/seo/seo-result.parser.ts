import { EmptyFlowiseResponseError, InvalidFlowiseJsonError } from './errors';
import { SeoDescription } from './types';

const FIELD_NAMES = [
  'title',
  'meta_description',
  'h1',
  'description',
  'bullets',
] as const;

const SEO_LIMITS = {
  title: 60,
  meta_description: 160,
  h1: 120,
  description: 1200,
  minBullets: 3,
  maxBullets: 5,
  bullet: 140,
};

export function extractFlowiseAnswer(payload: unknown): unknown {
  if (typeof payload === 'string') {
    return payload;
  }

  if (!payload || typeof payload !== 'object') {
    return payload;
  }

  const response = payload as Record<string, unknown>;

  if (response.json !== undefined && response.json !== null) {
    return response.json;
  }

  for (const key of ['text', 'answer', 'result', 'output']) {
    if (typeof response[key] === 'string' || typeof response[key] === 'object') {
      return response[key];
    }
  }

  return payload;
}

export function parseSeoResult(rawValue: unknown): SeoDescription {
  const parsed = parseJsonLikeValue(rawValue);
  const record = assertRecord(parsed);

  for (const field of FIELD_NAMES) {
    if (record[field] === undefined || record[field] === null) {
      throw new InvalidFlowiseJsonError(`Missing field: ${field}`);
    }
  }

  const bullets = record.bullets;
  if (!Array.isArray(bullets)) {
    throw new InvalidFlowiseJsonError('Field "bullets" must be an array');
  }

  const normalized: SeoDescription = {
    title: requireText(record.title, 'title'),
    meta_description: requireText(record.meta_description, 'meta_description'),
    h1: requireText(record.h1, 'h1'),
    description: requireText(record.description, 'description'),
    bullets: bullets.map((item, index) => requireText(item, `bullets[${index}]`)),
  };

  if (normalized.bullets.length === 0) {
    throw new InvalidFlowiseJsonError('Field "bullets" must not be empty');
  }

  validateSeoLimits(normalized);

  return normalized;
}

function validateSeoLimits(result: SeoDescription): void {
  if (result.title.length > SEO_LIMITS.title) {
    throw new InvalidFlowiseJsonError(`Field "title" must be up to ${SEO_LIMITS.title} characters`);
  }

  if (result.meta_description.length > SEO_LIMITS.meta_description) {
    throw new InvalidFlowiseJsonError(
      `Field "meta_description" must be up to ${SEO_LIMITS.meta_description} characters`,
    );
  }

  if (result.h1.length > SEO_LIMITS.h1) {
    throw new InvalidFlowiseJsonError(`Field "h1" must be up to ${SEO_LIMITS.h1} characters`);
  }

  if (result.description.length > SEO_LIMITS.description) {
    throw new InvalidFlowiseJsonError(
      `Field "description" must be up to ${SEO_LIMITS.description} characters`,
    );
  }

  if (
    result.bullets.length < SEO_LIMITS.minBullets ||
    result.bullets.length > SEO_LIMITS.maxBullets
  ) {
    throw new InvalidFlowiseJsonError(
      `Field "bullets" must contain ${SEO_LIMITS.minBullets}-${SEO_LIMITS.maxBullets} items`,
    );
  }

  for (const [index, bullet] of result.bullets.entries()) {
    if (bullet.length > SEO_LIMITS.bullet) {
      throw new InvalidFlowiseJsonError(
        `Field "bullets[${index}]" must be up to ${SEO_LIMITS.bullet} characters`,
      );
    }
  }
}

function parseJsonLikeValue(value: unknown): unknown {
  if (value && typeof value === 'object') {
    return value;
  }

  if (typeof value !== 'string') {
    throw new EmptyFlowiseResponseError();
  }

  const cleanValue = stripJsonFence(value.trim());
  if (!cleanValue) {
    throw new EmptyFlowiseResponseError();
  }

  try {
    return JSON.parse(cleanValue);
  } catch {
    const jsonBlock = extractJsonBlock(cleanValue);
    if (!jsonBlock) {
      throw new InvalidFlowiseJsonError();
    }

    try {
      return JSON.parse(jsonBlock);
    } catch {
      throw new InvalidFlowiseJsonError();
    }
  }
}

function stripJsonFence(value: string): string {
  return value
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function extractJsonBlock(value: string): string | null {
  const start = value.indexOf('{');
  const end = value.lastIndexOf('}');

  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  return value.slice(start, end + 1);
}

function assertRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new InvalidFlowiseJsonError('JSON root must be an object');
  }

  return value as Record<string, unknown>;
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidFlowiseJsonError(`Field "${field}" must be a non-empty string`);
  }

  return value.trim();
}
