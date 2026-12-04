import { describe, expect, it } from "vitest";

import type { NumberFormatOptions, NumericFormatOptions } from "../types";
import { formatNumber } from "./formatNumber";
import { createMaskFormatter } from "./maskFormatter";
import { createNumericFormatter } from "./numericFormatter";

const values = [
  0, 5, -5, 0.1, 0.005, 1.005, 12.345, 1234.5, -1234.567, 1234567.891, 1e21, 1e-7, 9007199254740992,
  -0,
];
const affixes: NumericFormatOptions[] = [
  {},
  { prefix: "₩" },
  { suffix: " 원" },
  { prefix: "US$", suffix: " USD" },
];
const numbers: NumericFormatOptions[] = [
  {},
  { decimalPlaces: 0 },
  { decimalPlaces: 2 },
  { decimalPlaces: 2, fixedDecimalPlaces: true },
  { fixedDecimalPlaces: true },
];
const groups: NumericFormatOptions[] = [
  {},
  { groupStyle: 0 },
  { groupStyle: 2 },
  { groupStyle: 3 },
  { groupStyle: 4 },
  { groupStyle: 5 },
  { groupStyle: 2.5 },
  { locale: "de-DE" },
  { groupStyle: 3, locale: "de-DE" },
  { groupSeparator: " ", decimalSeparator: "," },
  { groupStyle: 3, groupSeparator: " ", decimalSeparator: "," },
];
const signs: NumericFormatOptions[] = [{}, { allowNegative: true }];
const grid = affixes.flatMap((affix) =>
  numbers.flatMap((number) =>
    groups.flatMap((group) => signs.map((sign) => ({ ...affix, ...number, ...group, ...sign }))),
  ),
);

const shown = (value: number | string, options: NumericFormatOptions): string => {
  const formatter = createNumericFormatter(options);

  return formatter.format(formatter.fromValue(value));
};

describe("formatNumber와 입력 칸의 처음 글자", () => {
  // 로컬은 1초 안쪽이지만 CI는 브라우저 테스트와 CPU를 나눠 기본 5초를 넘기곤 한다.
  it(`숫자 모드 ${grid.length}개 옵션 × ${values.length}개 값이 같다`, { timeout: 30_000 }, () => {
    const different = grid.flatMap((options) =>
      values
        .filter((value) => formatNumber(value, options) !== shown(value, options))
        .map((value) => `${JSON.stringify(options)} ${value}`),
    );
    expect(different).toEqual([]);
  });

  it.each([
    "###-####-####",
    ["###-###-####", "###-####-####"],
    "#### #### #### ####",
    "(##) ##",
  ] as const)("패턴 모드 %j가 같다", (mask) => {
    const formatter = createMaskFormatter(mask);
    for (const value of [
      "",
      "0",
      "010",
      "0101",
      "01012345678",
      "0212345678",
      "12345678901234567890",
      "１２３",
    ]) {
      const options: NumberFormatOptions = { mask };
      expect(formatter.format(formatter.fromValue(value))).toBe(formatNumber(value, options));
    }
  });

  // 알려진 한계(ADR 0043): 아래 두 경우는 입력 칸과 formatNumber가 다르다. 고치면 이 테스트를 바꾼다.
  it("prefix가 소수점으로 끝나면 입력 칸은 보이지 않는 글자(U+200B)를 끼운다", () => {
    expect(formatNumber(5, { prefix: "Rs." })).toBe("Rs.5");
    expect(shown(5, { prefix: "Rs." })).toBe("Rs.​5");
  });

  it("prefix 안의 .을 소수점 ,와 함께 쓰면 입력 칸의 prefix가 깨진다", () => {
    const options = { groupStyle: 3, prefix: "Rs.", groupSeparator: " ", decimalSeparator: "," };
    expect(formatNumber(0, options)).toBe("Rs.0");
    expect(shown(0, options)).toBe("Rs0.");
  });
});
