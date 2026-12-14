import { z } from 'zod';

export const frameworkConfigSchema = z.object({
  TEST_ENV: z.enum(['local', 'dev', 'test', 'staging', 'prod']).default('local'),
  BASE_URL: z.string().url().optional(),
  DEMO_PORT: z.coerce.number().int().positive().default(4173),
  CI: z.string().optional(),
});

export type FrameworkConfig = z.infer<typeof frameworkConfigSchema>;

export function getFrameworkConfig(): FrameworkConfig {
  return frameworkConfigSchema.parse(process.env);
}

export function resolveBaseURL(): string {
  const config = getFrameworkConfig();
  return config.BASE_URL ?? `http://127.0.0.1:${config.DEMO_PORT}`;
}
