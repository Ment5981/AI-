import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { renderHtml } from "@/lib/export/html";
import { renderReactPage } from "@/lib/export/react";
import type { Data } from "@measured/puck";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const format = url.searchParams.get("format") || "html";

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let data: Data;
  try {
    data = JSON.parse(project.data) as Data;
  } catch {
    return NextResponse.json({ error: "Corrupt page data" }, { status: 500 });
  }

  const safeName = (project.name || "page").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase();

  if (format === "html") {
    const html = renderHtml(data, project.name);
    return new NextResponse(html, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-disposition": `attachment; filename="${safeName}.html"`,
      },
    });
  }

  if (format === "react") {
    const tsx = renderReactPage(data);
    return new NextResponse(tsx, {
      status: 200,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "content-disposition": `attachment; filename="${safeName}.tsx"`,
      },
    });
  }

  return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
}
