"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, UploadCloud, Loader2, ArrowLeft } from "lucide-react";

export default function NewPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [brief, setBrief] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const onFile = (f: File | null) => {
    setFile(f);
    setPreviewUrl(f ? URL.createObjectURL(f) : null);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setStage("Uploading image…");
      const fd = new FormData();
      fd.append("file", file);
      const upRes = await fetch("/api/upload", { method: "POST", body: fd });
      if (!upRes.ok) throw new Error("Upload failed");
      const { url } = (await upRes.json()) as { url: string };

      setStage("AI is designing your page…");
      const genRes = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ imageUrl: url, brief }),
      });
      if (!genRes.ok) {
        const { error: msg } = await genRes.json().catch(() => ({ error: "AI failed" }));
        throw new Error(msg || "AI failed");
      }
      const { data } = (await genRes.json()) as { data: unknown };

      setStage("Saving project…");
      const projRes = await fetch("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: file.name.replace(/\.[^.]+$/, "") || "New page",
          data,
          imageUrl: url,
        }),
      });
      if (!projRes.ok) throw new Error("Failed to save");
      const project = (await projRes.json()) as { id: string };

      router.push(`/editor/${project.id}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setBusy(false);
      setStage("");
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-zinc-600 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <h1 className="mt-4 flex items-center gap-2 text-3xl font-bold">
        <Sparkles className="h-7 w-7 text-indigo-600" />
        New page from image
      </h1>
      <p className="mt-1 text-zinc-600">Upload a product photo and (optionally) tell the AI about it.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Product image</span>
          <div className="relative flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 hover:border-indigo-400">
            <input
              type="file"
              accept="image/*"
              required
              disabled={busy}
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="" className="h-full w-full object-contain" />
            ) : (
              <div className="text-center text-zinc-500">
                <UploadCloud className="mx-auto h-10 w-10" />
                <p className="mt-2 text-sm">Click or drop an image here</p>
              </div>
            )}
          </div>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Brief (optional)</span>
          <textarea
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            disabled={busy}
            placeholder="e.g. Eco-friendly bamboo toothbrush, target audience: young professionals, key selling points: biodegradable, soft bristles, premium feel."
            rows={4}
            className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </label>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>
        )}

        <button
          type="submit"
          disabled={!file || busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-3 font-semibold text-white shadow disabled:cursor-not-allowed disabled:opacity-50 hover:bg-indigo-700 transition"
        >
          {busy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> {stage || "Working…"}
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" /> Generate page
            </>
          )}
        </button>
      </form>
    </main>
  );
}
