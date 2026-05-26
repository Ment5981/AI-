import { notFound } from "next/navigation";
import { Render, type Data } from "@measured/puck";
import { prisma } from "@/lib/db";
import { puckConfig } from "@/lib/puck/config";

export const dynamic = "force-dynamic";

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  let data: Data;
  try {
    data = JSON.parse(project.data) as Data;
  } catch {
    data = { root: { props: {} }, content: [] };
  }

  return <Render config={puckConfig} data={data} />;
}
