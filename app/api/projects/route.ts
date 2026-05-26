import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { emptyData } from "@/lib/puck/config";

export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { updatedAt: "desc" },
    select: { id: true, name: true, imageUrl: true, updatedAt: true, createdAt: true },
  });
  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const project = await prisma.project.create({
    data: {
      name: body.name ?? "Untitled page",
      data: JSON.stringify(body.data ?? emptyData),
      imageUrl: body.imageUrl ?? null,
    },
  });
  return NextResponse.json(project);
}
