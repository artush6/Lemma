import { expect, it } from "vitest";
import { relativeTime } from "./relativeTime";

const now = new Date(2026, 10, 22, 18, 0).getTime();
const ago = (ms: number) => new Date(now - ms).toISOString();

it("describes recent edits compactly", () => {
  expect(relativeTime(ago(30_000), now)).toBe("1 min ago");
  expect(relativeTime(ago(25 * 60_000), now)).toBe("25 min ago");
  expect(relativeTime(ago(3 * 3_600_000), now)).toBe("3 h ago");
  expect(relativeTime(ago(30 * 3_600_000), now)).toBe("Yesterday");
});

it("uses a short date for older edits and adds the year only when it differs", () => {
  const sameYear = new Date(2026, 9, 3).toISOString();
  const lastYear = new Date(2025, 9, 3).toISOString();
  expect(relativeTime(sameYear, now)).not.toMatch(/2026/);
  expect(relativeTime(lastYear, now)).toMatch(/2025/);
});
