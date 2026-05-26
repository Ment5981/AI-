import { NextResponse } from "next/server";
import { callWanImage, toRouteResponse } from "@/lib/dashscope-image";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await callWanImage(body);

    return toRouteResponse(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to call wan2.7 image API";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
