import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mergeAgendaInMonth, scheduledExamsFromToday } from "./examSchedule";

describe("examSchedule", () => {
  it("mergeAgendaInMonth lists exams in December 2026", () => {
    const items = mergeAgendaInMonth([], 2026, 11, 20);
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((item) => item.kind === "exam" && item.exam.courseCode === "Math 21")).toBe(
      true,
    );
  });

  describe("scheduledExamsFromToday", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2027-01-01T12:00:00"));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("returns no exams when the static schedule ends in 2026", () => {
      expect(scheduledExamsFromToday().length).toBe(0);
    });
  });
});