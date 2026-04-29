type Env = Record<string, string | undefined>;

const BOOLEAN_VALUES = new Set(['true', 'false']);

export function validateEnv(env: Env): Record<string, unknown> {
  const flowiseMock = readBoolean(env.FLOWISE_MOCK, 'FLOWISE_MOCK', false);

  const values = {
    ...env,
    PORT: readInteger(env.PORT, 'PORT', 3001, 1, 65535),
    FLOWISE_BASE_URL: readUrl(env.FLOWISE_BASE_URL, 'FLOWISE_BASE_URL', 'http://localhost:3000'),
    FLOWISE_CHATFLOW_ID: env.FLOWISE_CHATFLOW_ID,
    FLOWISE_API_KEY: env.FLOWISE_API_KEY,
    FLOWISE_TIMEOUT_MS: readInteger(
      env.FLOWISE_TIMEOUT_MS,
      'FLOWISE_TIMEOUT_MS',
      30000,
      1000,
      120000,
    ),
    FLOWISE_STREAMING: readBoolean(env.FLOWISE_STREAMING, 'FLOWISE_STREAMING', false),
    FLOWISE_MOCK: flowiseMock,
  };

  if (!flowiseMock && isMissingChatflowId(values.FLOWISE_CHATFLOW_ID)) {
    throw new Error('FLOWISE_CHATFLOW_ID is required when FLOWISE_MOCK is false');
  }

  return values;
}

function readInteger(
  value: string | undefined,
  name: string,
  fallback: number,
  min: number,
  max: number,
): number {
  if (value === undefined || value === '') {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new Error(`${name} must be an integer from ${min} to ${max}`);
  }

  return parsed;
}

function readBoolean(value: string | undefined, name: string, fallback: boolean): boolean {
  if (value === undefined || value === '') {
    return fallback;
  }

  const normalized = value.toLowerCase();
  if (!BOOLEAN_VALUES.has(normalized)) {
    throw new Error(`${name} must be true or false`);
  }

  return normalized === 'true';
}

function readUrl(value: string | undefined, name: string, fallback: string): string {
  const url = value || fallback;

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error();
    }

    return parsed.toString().replace(/\/+$/, '');
  } catch {
    throw new Error(`${name} must be a valid URL`);
  }
}

function isMissingChatflowId(value: string | undefined): boolean {
  return !value || value === 'replace-with-your-chatflow-id';
}
