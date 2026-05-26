import { NextResponse } from "next/server";
import { editPage } from "@/lib/ai/generate";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { instruction, currentData } = (await req.json()) as {
      instruction: string;
      currentData: unknown;
    };
    if (!instruction?.trim()) {
      return NextResponse.json({ error: "Empty instruction" }, { status: 400 });
    }
    const data = await editPage({ instruction, currentData });
    return NextResponse.json({ data });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    // eslint-disable-next-line no-console
    console.error("[ai/chat]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
