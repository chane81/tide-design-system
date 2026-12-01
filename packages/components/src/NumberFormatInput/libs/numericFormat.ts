import type { NumericFormatOptions } from "../types";

export interface NumberSeparators {
  /** 묶을 자릿수. `0`이면 묶지 않는다. */
  readonly groupSize: number;
  /** 묶음 구분자. 묶지 않으면 빈 문자열이다. */
  readonly group: string;
  readonly decimal: string;
  /** 소수점으로 받는 글자 */
  readonly decimalKeys: readonly string[];
}

function localeSeparators(locale: string | undefined): { group: string; decimal: string } {
  if (locale === undefined) return { group: ",", decimal: "." };
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567.5);

  return {
    group: parts.find((part) => part.type === "group")?.value ?? ",",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  };
}

/** 묶을 자릿수와 구분자를 정한다. 입력 칸과 `formatNumber`가 함께 쓴다. */
export function resolveSeparators(options: NumericFormatOptions): NumberSeparators {
  const separators = localeSeparators(options.locale);
  const groupSeparator = options.groupSeparator ?? separators.group;
  const decimal = options.decimalSeparator ?? separators.decimal;
  const groupStyle = options.groupStyle ?? 0;
  const groupSize = Number.isInteger(groupStyle) && groupStyle > 0 ? groupStyle : 0;

  return {
    groupSize,
    group: groupSize === 0 ? "" : groupSeparator,
    decimal,
    // 묶지 않을 때도 묶음 구분자와 같은 글자는 소수점으로 받지 않는다(예: de-DE의 ".").
    decimalKeys: [decimal, "."].filter((char) => char !== groupSeparator),
  };
}

/**
 * 숫자를 지수 표기 없는 숫자 문자열로 바꾼다. `decimalPlaces`가 있으면 그 자릿수로 반올림한다.
 * 입력 칸과 `formatNumber`가 함께 써서 반올림 결과를 맞춘다.
 */
export function toNumericString(value: number, decimalPlaces: number | undefined): string {
  if (decimalPlaces === undefined) {
    const plain = String(value);
    if (!/e/i.test(plain)) return plain;
  }

  return new Intl.NumberFormat("en-US", {
    useGrouping: false,
    maximumFractionDigits: decimalPlaces ?? 20,
    signDisplay: "negative",
  }).format(value);
}
