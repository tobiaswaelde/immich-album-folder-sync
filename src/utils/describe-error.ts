import { isAxiosError } from 'axios';

/**
 * Get a loggable description of an error.
 *
 * Never log axios errors themselves: they contain the request headers and thus the API key.
 */
export function describeError(err: unknown): string {
  if (isAxiosError(err)) {
    const details = err.response?.data?.message;
    return [err.message || err.code, details].filter(Boolean).join(': ');
  }
  return err instanceof Error ? err.message : String(err);
}
