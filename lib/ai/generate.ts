import { nanoid } from "nanoid";
import { openai, MODEL } from "./openai";
import { buildGenerateSystemPrompt, EDIT_SYSTEM_PROMPT } from "./prompts";
import { pageDataSchema, type PageData, type Block } from "@/lib/puck/schema";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function ensureIds(data: PageData): PageData {
  return {
    ...data,
    content: data.content.map((b) => {
      if (!b.props.id || typeof b.props.id !== "string") {
        return { ...b, props: { ...b.props, id: `${b.type}-${nanoid(6)}` } } as Block;
      }
      return b;
    }),
  };
}

function injectImage(data: PageData, imageUrl: string | null): PageData {
  if (!imageUrl) return data;
  return {
    ...data,
    content: data.content.map((b) => {
      if (b.type === "Hero" && !b.props.imageUrl) {
        return { ...b, props: { ...b.props, imageUrl } } as Block;
      }
      return b;
    }),
  };
}

async function callJson(opts: {
  system: string;
  userText: string;
  imageUrl?: string | null;
}): Promise<unknown> {
  const userParts: Array<
    | { type: "text"; text: string }
    | { type: "image_url"; image_url: { url: string; detail?: "low" | "high" | "auto" } }
  > = [{ type: "text", text: opts.userText }];

  if (opts.imageUrl) {
    userParts.push({
      type: "image_url",
      image_url: { url: opts.imageUrl, detail: "low" },
    });
  }

  const res = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.7,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: userParts as never },
    ],
  });

  const text = res.choices[0]?.message?.content ?? "{}";
  return parseJsonLoose(text);
}

/**
 * Some non-OpenAI providers (Qwen, etc.) wrap JSON in ```json fences or add
 * leading/trailing prose. Strip the most common patterns before parsing.
 */
function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  // Strip markdown fences: ```json ... ``` or ``` ... ```
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const inner = fenceMatch ? fenceMatch[1] : trimmed;
  // If still surrounded by prose, isolate the largest {...} block.
  const firstBrace = inner.indexOf("{");
  const lastBrace = inner.lastIndexOf("}");
  const candidate =
    firstBrace !== -1 && lastBrace > firstBrace
      ? inner.slice(firstBrace, lastBrace + 1)
      : inner;
  return JSON.parse(candidate);
}

/**
 * Try with image first; if the upstream relay fails (some don't support Vision
 * for ChatCompletions), retry text-only so the user still gets a page.
 */
async function callJsonWithFallback(opts: {
  system: string;
  userText: string;
  imageUrl?: string | null;
}): Promise<unknown> {
  try {
    return await callJson(opts);
  } catch (e) {
    if (!opts.imageUrl) throw e;
    // eslint-disable-next-line no-console
    console.warn("[ai] Vision call failed, retrying text-only:", e instanceof Error ? e.message : e);
    return callJson({
      ...opts,
      imageUrl: null,
      userText:
        opts.userText +
        "\n\n(Note: a product image was attached but the upstream relay rejected it; design from the brief alone.)",
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Public API                                                         */
/* ------------------------------------------------------------------ */

export async function generatePage(opts: {
  productImageUrl: string | null;
  /** Absolute URL the OpenAI Vision call can reach, e.g. https://host/uploads/xx.jpg */
  publicImageUrl: string | null;
  brief?: string;
}): Promise<PageData> {
  const system = buildGenerateSystemPrompt(opts.productImageUrl);
  const userText = opts.brief?.trim()
    ? `Product brief:\n${opts.brief.trim()}\n\nDesign the full detail page now.`
    : "Design a full detail page for the product shown in the image.";

  const tryParse = async (extraNote?: string) => {
    const raw = await callJsonWithFallback({
      system: extraNote ? `${system}\n\nIMPORTANT: ${extraNote}` : system,
      userText,
      imageUrl: opts.publicImageUrl,
    });
    return pageDataSchema.safeParse(raw);
  };

  let result = await tryParse();
  if (!result.success) {
    result = await tryParse(
      `Your previous response failed validation: ${result.error.message}. Output strictly valid JSON matching the schema.`
    );
  }
  if (!result.success) {
    throw new Error(`AI output failed schema validation: ${result.error.message}`);
  }

  return injectImage(ensureIds(result.data), opts.productImageUrl);
}

export async function editPage(opts: {
  currentData: unknown;
  instruction: string;
}): Promise<PageData> {
  const userText = `Current page JSON:\n${JSON.stringify(opts.currentData)}\n\nInstruction:\n${opts.instruction}`;

  const tryParse = async (extraNote?: string) => {
    const raw = await callJson({
      system: extraNote ? `${EDIT_SYSTEM_PROMPT}\n\nIMPORTANT: ${extraNote}` : EDIT_SYSTEM_PROMPT,
      userText,
    });
    return pageDataSchema.safeParse(raw);
  };

  let result = await tryParse();
  if (!result.success) {
    result = await tryParse(
      `Your previous response failed validation: ${result.error.message}. Output strictly valid JSON matching the schema.`
    );
  }
  if (!result.success) {
    throw new Error(`AI output failed schema validation: ${result.error.message}`);
  }

  return ensureIds(result.data);
}
