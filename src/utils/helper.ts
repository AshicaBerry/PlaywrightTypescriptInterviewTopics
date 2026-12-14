/**
 * Delay functions
 */

export function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function retry<T>(
  operation: () => Promise<T>,
  attempts = 3,
  waitMs = 250,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await delay(waitMs * attempt);
    }
  }
  throw lastError;
}
