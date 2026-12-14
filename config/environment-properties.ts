//Single source of truth for all env config
//Derives all urls from one env variable : TESTENV

export type TestEnvironment = 'local' | 'dev' | 'test' | 'staging' | 'prod';

export const environment = (process.env.TEST_ENV ?? 'local').toLowerCase() as TestEnvironment;

const environmentUrls: Record<TestEnvironment, string> = {
  local: 'http://127.0.0.1:4173',
  dev: process.env.DEV_BASE_URL ?? 'https://example.invalid',
  test: process.env.TEST_BASE_URL ?? 'https://example.invalid',
  staging: process.env.STAGING_BASE_URL ?? 'https://example.invalid',
  prod: process.env.PROD_BASE_URL ?? 'https://example.invalid',
};

export const baseURL =
  process.env.BASE_URL ?? environmentUrls[environment] ?? environmentUrls.local;
