/**
 * API utilities: timeout-aware fetch, retry logic, and error parsing.
 */

const DEFAULT_TIMEOUT_MS = 120_000; // 2 minutes — generous for local LLM

/**
 * Fetch wrapper with configurable timeout.
 * Throws a clear message when the request times out.
 */
export async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timer);
    return response;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. The server may be busy processing your document. Please try again.');
    }
    throw err;
  }
}

/**
 * Parses a response body safely. Returns { data, error }.
 */
export async function safeParseJSON(response) {
  try {
    const text = await response.text();
    if (!text || !text.trim()) {
      return { data: null, error: 'Server returned an empty response.' };
    }
    const data = JSON.parse(text);
    return { data, error: null };
  } catch {
    return { data: null, error: 'Server returned invalid data.' };
  }
}

/**
 * Full upload helper: posts FormData with timeout and returns parsed JSON.
 * Throws user-friendly errors.
 */
export async function uploadDocument(file, variant, timeoutMs = DEFAULT_TIMEOUT_MS) {
  if (!file) throw new Error('No file selected.');

  const formData = new FormData();
  formData.append('document', file);

  const response = await fetchWithTimeout(
    `/api/upload/${variant}`,
    { method: 'POST', body: formData },
    timeoutMs,
  );

  const { data, error: parseError } = await safeParseJSON(response);

  if (parseError) throw new Error(parseError);

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || `Upload failed (status ${response.status}).`);
  }

  return data;
}
