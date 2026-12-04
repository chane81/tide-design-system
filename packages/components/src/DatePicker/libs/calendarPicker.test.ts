import { parseDate } from "@internationalized/date";
import { describe, expect, test } from "vitest";

import {
  decadeStart,
  fromMonthKey,
  monthKey,
  nextPickerKey,
  shiftYearMonth,
  splitYearMonthTitle,
} from "./calendarPicker";

const parts = (locale: string): Intl.DateTimeFormatPart[] =>
  new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).formatToParts(
    new Date(2026, 11, 4),
  );

describe("calendarPicker", () => {
  test("decadeStart는 10년 묶음의 첫 해다", () => {
    expect(decadeStart(2026)).toBe(2020);
    expect(decadeStart(2020)).toBe(2020);
    expect(decadeStart(2019)).toBe(2010);
  });

  test("monthKey와 fromMonthKey는 서로 되돌린다", () => {
    expect(fromMonthKey(monthKey({ year: 2026, month: 12 }))).toEqual({ year: 2026, month: 12 });
    expect(monthKey({ year: 2027, month: 1 }) - monthKey({ year: 2026, month: 12 })).toBe(1);
  });

  describe("nextPickerKey", () => {
    const range = { blockStart: 2020, page: 10, min: 1, max: 9999 };

    test("방향키는 한 칸·한 줄, PageUp/PageDown은 묶음, Home/End는 묶음 끝으로 간다", () => {
      expect(nextPickerKey("ArrowLeft", 2026, range)).toBe(2025);
      expect(nextPickerKey("ArrowRight", 2026, range)).toBe(2027);
      expect(nextPickerKey("ArrowUp", 2026, range)).toBe(2023);
      expect(nextPickerKey("ArrowDown", 2026, range)).toBe(2029);
      expect(nextPickerKey("PageUp", 2026, range)).toBe(2016);
      expect(nextPickerKey("PageDown", 2026, range)).toBe(2036);
      expect(nextPickerKey("Home", 2026, range)).toBe(2020);
      expect(nextPickerKey("End", 2026, range)).toBe(2029);
    });

    test("범위 밖으로는 가지 않는다", () => {
      const limited = { ...range, min: 2024, max: 2027 };
      expect(nextPickerKey("ArrowUp", 2025, limited)).toBe(2024);
      expect(nextPickerKey("End", 2025, limited)).toBe(2027);
    });

    test("RTL이면 좌우가 바뀐다", () => {
      expect(nextPickerKey("ArrowLeft", 2026, range, true)).toBe(2027);
    });

    test("다른 키는 처리하지 않는다", () => {
      expect(nextPickerKey("a", 2026, range)).toBeNull();
    });
  });

  describe("splitYearMonthTitle", () => {
    test("ko-KR은 「2026년」·「12월」 순서로 나눈다", () => {
      expect(splitYearMonthTitle(parts("ko-KR"))).toEqual([
        { type: "year", text: "2026년" },
        { type: "literal", text: " " },
        { type: "month", text: "12월" },
      ]);
    });

    test("en-US는 월이 앞이다", () => {
      expect(splitYearMonthTitle(parts("en-US"))).toEqual([
        { type: "month", text: "December" },
        { type: "literal", text: " " },
        { type: "year", text: "2026" },
      ]);
    });

    test("ja-JP는 구분 글자를 앞 조각에 붙인다", () => {
      expect(splitYearMonthTitle(parts("ja-JP"))).toEqual([
        { type: "year", text: "2026年" },
        { type: "month", text: "12月" },
      ]);
    });
  });

  describe("shiftYearMonth", () => {
    const shift = (...args: Parameters<typeof shiftYearMonth>): string | undefined =>
      shiftYearMonth(...args)?.toString();

    test("해·달만 바꾸고 일은 유지한다", () => {
      expect(shift(parseDate("2020-03-12"), { month: 6 })).toBe("2020-06-12");
      expect(shift(parseDate("2020-03-12"), { year: 2024 })).toBe("2024-03-12");
    });

    test("일이 그 달을 넘으면 끝날로 줄인다", () => {
      expect(shift(parseDate("2024-01-31"), { month: 2 })).toBe("2024-02-29");
      expect(shift(parseDate("2024-02-29"), { year: 2023 })).toBe("2023-02-28");
    });

    test("min·max 밖이면 경계로 맞춘다", () => {
      const limits = { min: parseDate("2024-03-20"), max: parseDate("2024-06-10") };
      expect(shift(parseDate("2024-05-12"), { month: 3 }, limits)).toBe("2024-03-20");
      expect(shift(parseDate("2024-05-12"), { month: 6 }, limits)).toBe("2024-06-10");
    });

    test("맞춘 날이 막힌 날이면 null이다", () => {
      const isUnavailable = (date: { day: number }): boolean => date.day === 12;
      expect(shift(parseDate("2020-03-12"), { month: 6 }, { isUnavailable })).toBeUndefined();
    });
  });
});
