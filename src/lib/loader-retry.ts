/**
 * Retries a loader call once when the underlying fetch is dropped.
 *
 * A reload or fast navigation cancels the in-flight server function request,
 * which surfaces as "Failed to fetch" / "aborted" and blanks the screen.
 * Retrying transient network failures keeps the page rendering.
 */
export async function retryOnNetworkError<T>(run: () => Promise<T>, attempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (!isTransientNetworkError(error)) throw error;
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  throw lastError;
}

export function isTransientNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.name === "AbortError") return true;
  const message = error.message.toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("load failed") ||
    message.includes("aborted") ||
    message.includes("network error")
  );
}
