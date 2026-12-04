import { CalendarDate } from "@internationalized/date";
import { afterEach, describe, expect, it, vi } from "vitest";

import { parseIsoDate, toIsoDate } from "./isoDate";

describe("parseIsoDate", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("YYYY-MM-DD를 CalendarDate로 바꾼다", () => {
    const date = parseIsoDate("2026-12-04");

    expect(date).toBeInstanceOf(CalendarDate);
    expect(date?.year).toBe(2026);
    expect(date?.month).toBe(12);
    expect(date?.day).toBe(4);
  });

  it("빈 문자열과 null·undefined는 경고 없이 null이다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(parseIsoDate("")).toBeNull();
    expect(parseIsoDate(null)).toBeNull();
    expect(parseIsoDate(undefined)).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it("0을 채우지 않은 값은 null이고 경고한다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(parseIsoDate("2026-12-4")).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain('"2026-12-4"');
  });

  it("없는 날짜는 예외 없이 null이다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(parseIsoDate("2026-02-30")).toBeNull();
    expect(parseIsoDate("2026-13-01")).toBeNull();
  });

  it("같은 값은 한 번만 경고한다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    parseIsoDate("2026/12/04");
    parseIsoDate("2026/12/04");

    expect(warn).toHaveBeenCalledOnce();
  });

  it("production에서는 경고하지 않는다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("NODE_ENV", "production");

    try {
      expect(parseIsoDate("04.12.2026")).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
    expect(warn).not.toHaveBeenCalled();
  });
});

describe("toIsoDate", () => {
  it("한 자리 월·일도 0을 채운 YYYY-MM-DD다", () => {
    expect(toIsoDate(new CalendarDate(2026, 3, 9))).toBe("2026-03-09");
  });
});
