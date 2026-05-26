const DASHSCOPE_BASE_URL = process.env.DASHSCOPE_BASE_URL ?? "https://dashscope.aliyuncs.com/api/v1";
const DASHSCOPE_IMAGE_MODEL = process.env.DASHSCOPE_IMAGE_MODEL ?? "wan2.7-image-pro";

type WanContent = {
  text?: string;
  image?: string;
};

type WanImageRequest = {
  prompt?: string;
  images?: string[];
  model?: string;
  parameters?: Record<string, unknown>;
  size?: string;
  n?: number;
  watermark?: boolean;
  thinking_mode?: boolean;
  enable_sequential?: boolean;
  bbox_list?: unknown;
};

function getDashScopeConfig() {
  const apiKey = process.env.DASHSCOPE_API_KEY;

  if (!apiKey) {
    throw new Error("Missing DASHSCOPE_API_KEY. Add it to your .env file.");
  }

  return {
    apiKey,
    baseUrl: DASHSCOPE_BASE_URL.replace(/\/$/, ""),
    imageModel: DASHSCOPE_IMAGE_MODEL,
  };
}

function buildWanRequest(body: WanImageRequest) {
  const prompt = body.prompt;

  if (!prompt || typeof prompt !== "string") {
    throw new Error("prompt is required");
  }

  const content: WanContent[] = [];

  if (Array.isArray(body.images)) {
    for (const image of body.images) {
      if (typeof image === "string" && image.trim()) {
        content.push({ image });
      }
    }
  }

  content.push({ text: prompt });

  const parameters: Record<string, unknown> = {
    size: body.size ?? "2K",
    n: body.n ?? 1,
    watermark: body.watermark ?? false,
    ...body.parameters,
  };

  if (typeof body.thinking_mode === "boolean") {
    parameters.thinking_mode = body.thinking_mode;
  }

  if (typeof body.enable_sequential === "boolean") {
    parameters.enable_sequential = body.enable_sequential;
  }

  if (body.bbox_list !== undefined) {
    parameters.bbox_list = body.bbox_list;
  }

  return {
    model: body.model ?? DASHSCOPE_IMAGE_MODEL,
    input: {
      messages: [
        {
          role: "user",
          content,
        },
      ],
    },
    parameters,
  };
}

export async function callWanImage(body: WanImageRequest) {
  const { apiKey, baseUrl, imageModel } = getDashScopeConfig();
  const payload = buildWanRequest({
    model: imageModel,
    ...body,
  });

  return fetch(`${baseUrl}/services/aigc/multimodal-generation/generation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function toRouteResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "application/json";
  const body = await response.text();

  return new Response(body, {
    status: response.status,
    headers: {
      "Content-Type": contentType,
    },
  });
}
