"use client";

import "@measured/puck/puck.css";
import { Puck, type Data } from "@measured/puck";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { puckConfig } from "@/lib/puck/config";
import AIChatPanel from "./AIChatPanel";
import ExportMenu from "./ExportMenu";

type Props = {
  projectId: string;
  initialName: string;
  initialData: Data;
};

type SaveState = "idle" | "saving" | "saved" | "error";

export default function EditorShell({ projectId, initialName, initialData }: Props) {
  const [name, setName] = useState(initialName);
  const [data, setData] = useState<Data>(initialData);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced autosave
  const scheduleSave = useCallback(
    (next: { name?: string; data?: Data }) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSaveState("saving");
      saveTimer.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/projects/${projectId}`, {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(next),
          });
          setSaveState(res.ok ? "saved" : "error");
        } catch {
          setSaveState("error");
        }
      }, 700);
    },
    [projectId]
  );

  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
  }, []);

  const onChange = useCallback(
    (next: Data) => {
      setData(next);
      scheduleSave({ data: next });
    },
    [scheduleSave]
  );

  const onRename = (next: string) => {
    setName(next);
    scheduleSave({ name: next });
  };

  // Called by AI chat after a successful edit
  const applyAIData = (next: Data) => {
    setData(next);
    scheduleSave({ data: next });
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-100">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
            title="Back to dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <input
            value={name}
            onChange={(e) => onRename(e.target.value)}
            className="rounded px-2 py-1 text-sm font-semibold focus:bg-zinc-100 focus:outline-none"
          />
          <SaveBadge state={saveState} />
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/preview/${projectId}`}
            target="_blank"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50"
          >
            Preview
          </Link>
          <ExportMenu projectId={projectId} />
        </div>
      </header>

      {/* Main: Puck + AI chat sidebar */}
      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1">
          <Puck
            config={puckConfig}
            data={data}
            onChange={onChange}
            onPublish={(d) => scheduleSave({ data: d })}
          />
        </div>
        <AIChatPanel currentData={data} onApply={applyAIData} />
      </div>
    </div>
  );
}

function SaveBadge({ state }: { state: SaveState }) {
  if (state === "saving") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
        <Loader2 className="h-3 w-3 animate-spin" /> Saving…
      </span>
    );
  }
  if (state === "saved") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
        <Check className="h-3 w-3" /> Saved
      </span>
    );
  }
  if (state === "error") {
    return <span className="text-xs text-red-600">Save failed</span>;
  }
  return null;
}
