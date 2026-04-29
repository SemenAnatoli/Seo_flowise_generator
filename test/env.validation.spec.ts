import { describe, expect, it } from 'vitest';
import { validateEnv } from '../src/config/env.validation';

describe('env validation', () => {
  it('allows mock mode without chatflow id', () => {
    const result = validateEnv({
      FLOWISE_MOCK: 'true',
    });

    expect(result.FLOWISE_MOCK).toBe(true);
    expect(result.PORT).toBe(3001);
    expect(result.FLOWISE_TIMEOUT_MS).toBe(30000);
  });

  it('requires chatflow id when mock mode is disabled', () => {
    expect(() =>
      validateEnv({
        FLOWISE_MOCK: 'false',
      }),
    ).toThrow('FLOWISE_CHATFLOW_ID is required');
  });

  it('rejects invalid timeout value', () => {
    expect(() =>
      validateEnv({
        FLOWISE_MOCK: 'true',
        FLOWISE_TIMEOUT_MS: 'ten seconds',
      }),
    ).toThrow('FLOWISE_TIMEOUT_MS must be an integer');
  });

  it('rejects invalid Flowise base URL', () => {
    expect(() =>
      validateEnv({
        FLOWISE_MOCK: 'true',
        FLOWISE_BASE_URL: 'localhost:3000',
      }),
    ).toThrow('FLOWISE_BASE_URL must be a valid URL');
  });
});
