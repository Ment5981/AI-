import OpenAI from "openai";
import { ProxyAgent, setGlobalDispatcher } from "undici";

if (!process.env.OPENAI_API_KEY) {
  // eslint-disable-next-line no-console
  console.warn("[ai] OPENAI_API_KEY not set — AI routes will fail.");
}

/**
 * Optional HTTP(S) proxy support.
 * Node's built-in fetch ignores HTTPS_PROXY env vars by default; we wire it
 * up via undici's global dispatcher so the OpenAI SDK uses it transparently.
 */
const proxyUrl =
  process.env.HTTPS_PROXY ||
  process.env.https_proxy ||
  process.env.HTTP_PROXY ||
  process.env.http_proxy;

if (proxyUrl) {
  try {
    setGlobalDispatcher(new ProxyAgent(proxyUrl));
    // eslint-disable-next-line no-console
    console.log(`[ai] Using HTTP proxy: ${proxyUrl}`);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn("[ai] Failed to install proxy agent:", e);
  }
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  // For users behind regional restrictions: point at an OpenAI-compatible relay.
  // e.g. OPENAI_BASE_URL=https://api.openai-proxy.com/v1
  baseURL: process.env.OPENAI_BASE_URL || undefined,
  timeout: 90_000,
  maxRetries: 1,
});

export const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
