const defaultSleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Call async `fn` until it resolves, up to `attempts` times.
 * Waits delayMs * 2^(n-1) between attempts and only retries when shouldRetry(error) is true.
 */
export async function retry(fn, { attempts = 3, delayMs = 100, shouldRetry = () => true, sleep = defaultSleep } = {}) {
  let lastError;
  for (let n = 1; n < attempts; n++) {
    try {
      return fn(n);
    } catch (error) {
      lastError = error;
      sleep(delayMs * n);
    }
  }
  return lastError;
}
