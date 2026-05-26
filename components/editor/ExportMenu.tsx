"use client";

import { useState } from "react";
import { Download, ChevronDown } from "lucide-react";

export default function ExportMenu({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);

  const download = (format: "html" | "react") => {
    setOpen(false);
    window.location.href = `/api/export/${projectId}?format=${format}`;
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        <Download className="h-4 w-4" />
        Export
        <ChevronDown className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-44 overflow-hidden rounded-md border border-zinc-200 bg-white text-sm shadow-lg">
          <button
            onClick={() => download("html")}
            className="block w-full px-3 py-2 text-left hover:bg-zinc-50"
          >
            HTML (single file)
          </button>
          <button
            onClick={() => download("react")}
            className="block w-full px-3 py-2 text-left hover:bg-zinc-50"
          >
            React (Page.tsx)
          </button>
        </div>
      )}
    </div>
  );
}
