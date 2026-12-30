"use client";

type Props = { value: unknown };

function colorize(json: string): string {
  return json
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, (match) => {
      const isKey = match.endsWith(":");
      return `<span class="${isKey ? "text-cyan-300" : "text-amber-200"}">${match}</span>`;
    })
    .replace(/\b(true|false|null)\b/g, `<span class="text-fuchsia-300">$1</span>`)
    .replace(/\b(-?\d+(?:\.\d+)?)\b/g, `<span class="text-emerald-300">$1</span>`);
}

export function JsonViewer({ value }: Props) {
  const json = JSON.stringify(value, null, 2)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return (
    <pre
      className="max-h-56 overflow-auto rounded-xl border border-white/8 bg-black/30 p-3 font-mono text-[11px] leading-5 text-white/70"
      dangerouslySetInnerHTML={{ __html: colorize(json) }}
    />
  );
}
