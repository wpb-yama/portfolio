"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";

export default function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }
  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-2 hover:text-ink transition-colors"
      style={{ fontSize: 13, color: "var(--ink-mute)" }}
    >
      <Link2 size={15} />
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}
