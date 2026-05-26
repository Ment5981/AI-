"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function DeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this page? This cannot be undone.")) return;
        start(async () => {
          await fetch(`/api/projects/${id}`, { method: "DELETE" });
          router.refresh();
        });
      }}
      className="inline-flex items-center gap-1 text-zinc-500 hover:text-red-600 disabled:opacity-50"
    >
      <Trash2 className="h-4 w-4" />
      {pending ? "..." : "Delete"}
    </button>
  );
}
