/**
 * Service to connect with a locally running LLaMA 3 model (e.g., via Ollama).
 * Includes timeout handling for slow model responses.
 */

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434/api/generate';
const MODEL_NAME = process.env.MODEL_NAME || 'llama3';
const LLM_TIMEOUT_MS = 120_000; // 2 minutes

export const generateLLMResponse = async (prompt) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL_NAME,
        prompt: prompt,
        format: 'json',
        stream: false,
        options: {
          temperature: 0.2,
          num_ctx: 8192,
        },
      }),
    });

    clearTimeout(timer);

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`LLM API returned status ${response.status}: ${body.substring(0, 200)}`);
    }

    const data = await response.json();

    if (!data.response) {
      console.warn('LLM returned empty response field:', data);
      return '{}';
    }

    return data.response;
  } catch (error) {
    clearTimeout(timer);

    if (error.name === 'AbortError') {
      throw new Error('AI model timed out after 2 minutes. The document may be too complex. Try a shorter excerpt.');
    }

    if (error.message.includes('ECONNREFUSED') || error.message.includes('fetch failed')) {
      throw new Error('Could not connect to local AI model. Please ensure Ollama is running (ollama serve).');
    }

    throw error;
  }
};
