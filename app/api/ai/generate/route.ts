import { NextResponse } from "next/server";
import { generatePage } from "@/lib/ai/generate";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { imageUrl, brief } = (await req.json()) as { imageUrl?: string; brief?: string };

    // Build absolute URL the OpenAI Vision API can reach.
    // For local /uploads/* paths we fall back to data URL via reading the file.
    const origin = req.headers.get("origin") || new URL(req.url).origin;
    let publicImageUrl: string | null = null;
    if (imageUrl) {
      if (/^https?:\/\//i.test(imageUrl)) {
        publicImageUrl = imageUrl;
      } else if (imageUrl.startsWith("/uploads/")) {
        // Try absolute origin first; if origin is localhost OpenAI cannot reach it,
        // so we read the file and build a data: URL.
        const isLocal = /localhost|127\.0\.0\.1/i.test(origin);
        if (!isLocal) {
          publicImageUrl = origin + imageUrl;
        } else {
          const { readFile } = await import("node:fs/promises");
          const { join } = await import("node:path");
          const path = join(process.cwd(), "public", imageUrl.replace(/^\//, ""));
          const buf = await readFile(path);
          const ext = (imageUrl.split(".").pop() || "jpeg").toLowerCase();
          const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
          publicImageUrl = `data:${mime};base64,${buf.toString("base64")}`;
        }
      }
    }

    const data = await generatePage({
      productImageUrl: imageUrl || null,
      publicImageUrl,
      brief,
    });

    return NextResponse.json({ data });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    // eslint-disable-next-line no-console
    console.error("[ai/generate]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
