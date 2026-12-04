import { parseDate } from "@internationalized/date";
import { afterEach, describe, expect, it, vi } from "vitest";

import { formatDate, parseDateFormat, resolveDateFormat } from "./dateFormat";

describe("parseDateFormat", () => {
  it("기본 형식을 연·월·일과 구분자로 나눈다", () => {
    expect(parseDateFormat("yyyy-MM-dd")).toEqual([
      { type: "year" },
      { type: "literal", text: "-" },
      { type: "month" },
      { type: "literal", text: "-" },
      { type: "day" },
    ]);
  });

  it("토큰 순서와 여러 글자 구분자, 앞뒤 구분자를 그대로 둔다", () => {
    expect(parseDateFormat("dd.MM.yyyy")?.map((part) => part.type)).toEqual([
      "day",
      "literal",
      "month",
      "literal",
      "year",
    ]);
    expect(parseDateFormat("yyyy. MM. dd.")).toEqual([
      { type: "year" },
      { type: "literal", text: ". " },
      { type: "month" },
      { type: "literal", text: ". " },
      { type: "day" },
      { type: "literal", text: "." },
    ]);
  });

  it("구분자 없이 붙은 토큰도 읽는다", () => {
    expect(parseDateFormat("yyyyMMdd")?.map((part) => part.type)).toEqual(["year", "month", "day"]);
  });

  it.each([
    ["소문자 월(mm)", "yyyy-mm-dd"],
    ["대문자 연(YYYY)", "YYYY-MM-DD"],
    ["토큰 누락", "yyyy-MM"],
    ["토큰 중복", "yyyy-MM-dd-dd"],
    ["모르는 글자 토큰", "yyyy-MMM-dd"],
    ["연 다섯 자리", "yyyyy-MM-dd"],
    ["한글 글자", "yyyy년 MM월 dd일"],
    ["빈 문자열", ""],
  ])("%s이면 null이다", (_, format) => {
    expect(parseDateFormat(format)).toBeNull();
  });
});

describe("resolveDateFormat", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("읽을 수 있으면 경고 없이 그대로 쓴다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(resolveDateFormat("yyyy/MM/dd")[1]).toEqual({ type: "literal", text: "/" });
    expect(warn).not.toHaveBeenCalled();
  });

  it("읽지 못하면 한 번 경고하고 yyyy-MM-dd를 쓴다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(resolveDateFormat("yyyy.mm.dd")).toEqual(parseDateFormat("yyyy-MM-dd"));
    resolveDateFormat("yyyy.mm.dd");

    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain('"yyyy.mm.dd"');
  });
});

describe("formatDate", () => {
  it("조각 순서대로 자리를 채워 적는다", () => {
    const date = parseDate("2026-03-05");
    expect(formatDate(date, parseDateFormat("yyyy-MM-dd") ?? [])).toBe("2026-03-05");
    expect(formatDate(date, parseDateFormat("dd.MM.yyyy") ?? [])).toBe("05.03.2026");
  });
});
