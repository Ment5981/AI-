import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import EditorShell from "@/components/editor/EditorShell";
import type { Data } from "@measured/puck";

export const dynamic = "force-dynamic";

export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  let data: Data;
  try {
    data = JSON.parse(project.data) as Data;
  } catch {
    data = { root: { props: {} }, content: [] };
  }

  return (
    <EditorShell
      projectId={project.id}
      initialName={project.name}
      initialData={data}
    />
  );
}
