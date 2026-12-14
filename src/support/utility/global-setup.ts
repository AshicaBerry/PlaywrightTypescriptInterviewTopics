import { mkdir } from 'node:fs/promises';
import { resolveBaseURL } from '../config.js';

/**
 * Playwright global setup file - DCR registration, certs
 */
export default async function globalSetup(): Promise<void> {
  await mkdir('test-results', { recursive: true });

  const baseURL = resolveBaseURL();
  const response = await fetch(`${baseURL}/api/status`);

  if (!response.ok) {
    throw new Error(`Global setup failed: ${baseURL}/api/status returned ${response.status}`);
  }

  const status = (await response.json()) as { status?: string };
  if (status.status !== 'ok') {
    throw new Error(`Global setup failed: unexpected API status ${JSON.stringify(status)}`);
  }
}
