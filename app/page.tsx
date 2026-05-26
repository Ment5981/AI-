import Link from "next/link";
import { prisma } from "@/lib/db";
import { Sparkles, Plus, ExternalLink } from "lucide-react";
import DeleteButton from "@/components/dashboard/DeleteButton";

export const dynamic = "force-dynamic";

export default async function Home() {
  const projects = await prisma.project.findMany({
    orderBy: { updatedAt: "desc" },
    select: { id: true, name: true, imageUrl: true, updatedAt: true },
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <Sparkles className="h-7 w-7 text-indigo-600" />
            AI Detail Page Builder
          </h1>
          <p className="mt-1 text-zinc-600">
            Upload a product photo, get a fully editable detail page in seconds.
          </p>
        </div>
        <Link
          href="/new"
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 font-semibold text-white shadow hover:bg-indigo-700 transition"
        >
          <Plus className="h-5 w-5" />
          New from image
        </Link>
      </header>

      <section className="mt-10">
        {projects.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-zinc-300 p-16 text-center">
            <p className="text-zinc-500">No pages yet.</p>
            <Link
              href="/new"
              className="mt-4 inline-block font-semibold text-indigo-600 hover:underline"
            >
              Create your first page →
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li
                key={p.id}
                className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <Link href={`/editor/${p.id}`} className="block">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                    {p.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imageUrl}
                        alt=""
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-zinc-400">
                        No preview
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="truncate font-semibold">{p.name}</h3>
                    <p className="mt-1 text-xs text-zinc-500">
                      Updated {new Date(p.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </Link>
                <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-2 text-sm">
                  <Link
                    href={`/preview/${p.id}`}
                    className="inline-flex items-center gap-1 text-zinc-600 hover:text-indigo-600"
                  >
                    <ExternalLink className="h-4 w-4" /> Preview
                  </Link>
                  <DeleteButton id={p.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
