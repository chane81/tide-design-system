import { describe, expect, it } from "vitest";

import { formatNumber } from "./formatNumber";

describe("formatNumber 숫자 모드", () => {
  it.each([
    [1234567, {}, "1,234,567"],
    [1234.5, { prefix: "₩", suffix: " 원" }, "₩1,234.5 원"],
    [1.005, { decimalPlaces: 2 }, "1.01"],
    [1.236, { decimalPlaces: 2 }, "1.24"],
    [7, { decimalPlaces: 2, fixedDecimalPlaces: true }, "7.00"],
    [-1200, { allowNegative: true }, "-1,200"],
    [-1200, {}, "1,200"],
    [123456789, { groupStyle: "wan" }, "1,2345,6789"],
    [1234567, { groupStyle: "none" }, "1234567"],
    [1234567.5, { locale: "de-DE" }, "1.234.567,5"],
    [1234567, { locale: "de-DE", groupSeparator: " " }, "1 234 567"],
    [1e21, {}, "1,000,000,000,000,000,000,000"],
    [0.0000001, {}, "0.0000001"],
    ["12345678901234567890", {}, "12,345,678,901,234,567,890"],
  ] as const)("%s, %j → %s", (value, options, expected) => {
    expect(formatNumber(value, options)).toBe(expected);
  });

  it("빈 값은 빈 문자열이다", () => {
    expect(formatNumber(null)).toBe("");
    expect(formatNumber(undefined)).toBe("");
    expect(formatNumber(Number.NaN)).toBe("");
  });
});

describe("formatNumber 패턴 모드", () => {
  const phone = ["###-####-####", "###-###-####"] as const;

  it.each([
    ["01012345678", "010-1234-5678"],
    ["0101234567", "010-123-4567"],
    ["010", "010"],
    ["0101", "010-1"],
    ["010-1234-5678", "010-1234-5678"],
    ["０１０１２３４５６７８", "010-1234-5678"],
    ["010123456789", "010-1234-5678"],
  ])("%s → %s", (value, expected) => {
    expect(formatNumber(value, { mask: phone })).toBe(expected);
  });

  it("틀 끝의 고정 글자는 자리를 다 채웠을 때만 붙는다", () => {
    expect(formatNumber("12", { mask: "(##)" })).toBe("(12)");
    expect(formatNumber("1", { mask: "(##)" })).toBe("(1");
  });

  it("숫자 값은 앞자리 0이 없다", () => {
    expect(formatNumber(1012345678, { mask: phone })).toBe("101-234-5678");
  });
});
