import { parseDate } from "@internationalized/date";
import { describe, expect, test, vi } from "vitest";

import { toUnavailableMatcher } from "./dateUnavailable";

// 2026-12-04는 금요일이다.
const week = ["2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07"];

const blocked = (matcher: ReturnType<typeof toUnavailableMatcher>): string[] =>
  week.filter((date) => matcher?.(parseDate(date)));

describe("toUnavailableMatcher", () => {
  test("값이 없으면 판정 함수도 없다", () => {
    expect(toUnavailableMatcher(undefined, "ko-KR")).toBeUndefined();
  });

  test('"weekend"는 ko-KR에서 토·일을 막는다', () => {
    expect(blocked(toUnavailableMatcher("weekend", "ko-KR"))).toEqual(["2026-12-05", "2026-12-06"]);
  });

  test('"weekend"는 ar-AE에서 금·토를 막는다', () => {
    expect(blocked(toUnavailableMatcher("weekend", "ar-AE"))).toEqual(["2026-12-04", "2026-12-05"]);
  });

  test("함수는 ISO 날짜와 locale 기준 isWeekend를 담은 객체 하나를 받는다", () => {
    const isDateUnavailable = vi.fn(() => false);
    toUnavailableMatcher(isDateUnavailable, "ar-AE")?.(parseDate("2026-12-04"));

    expect(isDateUnavailable).toHaveBeenCalledWith({
      date: "2026-12-04",
      isWeekend: true,
      dayOfWeek: 5,
    });
  });

  test.each(["ko-KR", "ko-KR-u-fw-mon", "en-US", "ar-AE"])(
    "dayOfWeek는 %s에서도 0 일요일 … 6 토요일이다",
    (locale) => {
      const days: number[] = [];
      const matcher = toUnavailableMatcher(({ dayOfWeek }) => {
        days.push(dayOfWeek);

        return false;
      }, locale);
      week.forEach((date) => matcher?.(parseDate(date)));

      expect(days).toEqual([5, 6, 0, 1]);
    },
  );

  test("date로 고른 날만 막는다", () => {
    const matcher = toUnavailableMatcher(({ date }) => date === "2026-12-07", "ko-KR");

    expect(blocked(matcher)).toEqual(["2026-12-07"]);
  });
});
