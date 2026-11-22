const dayMs = 86_400_000;

/** Compact edit time shared by Home and library lists: "5 min ago", "3 h ago", "Yesterday", "19 Nov". */
export function relativeTime(iso: string, now = Date.now()) {
  const diff = now - new Date(iso).getTime();
  if (diff < 3_600_000) return `${Math.max(1, Math.round(diff / 60_000))} min ago`;
  if (diff < dayMs) return `${Math.round(diff / 3_600_000)} h ago`;
  if (diff < 2 * dayMs) return "Yesterday";
  const date = new Date(iso);
  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() !== new Date(now).getFullYear() ? { year: "numeric" } : {}),
  });
}
