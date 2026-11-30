import type { NumericFormatProps } from "react-number-format";

import type { NumericFormatOptions } from "../types";

type LibraryNumericOptions = Pick<
  NumericFormatProps,
  | "prefix"
  | "suffix"
  | "decimalScale"
  | "fixedDecimalScale"
  | "allowNegative"
  | "thousandSeparator"
  | "thousandsGroupStyle"
  | "decimalSeparator"
  | "allowedDecimalSeparators"
>;

function localeSeparators(locale: string | undefined): { group: string; decimal: string } {
  if (locale === undefined) return { group: ",", decimal: "." };
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567.5);

  return {
    group: parts.find((part) => part.type === "group")?.value ?? ",",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  };
}

/** Tide 옵션을 react-number-format 옵션으로 바꾼다. */
export function toLibraryNumericOptions(options: NumericFormatOptions): LibraryNumericOptions {
  const separators = localeSeparators(options.locale);
  const groupSeparator = options.groupSeparator ?? separators.group;
  const decimalSeparator = options.decimalSeparator ?? separators.decimal;
  const groupStyle = options.groupStyle ?? "thousand";

  return {
    prefix: options.prefix,
    suffix: options.suffix,
    decimalScale: options.decimalPlaces,
    fixedDecimalScale: options.fixedDecimalPlaces ?? false,
    allowNegative: options.allowNegative ?? false,
    thousandSeparator: groupStyle === "none" ? false : groupSeparator,
    thousandsGroupStyle: groupStyle,
    decimalSeparator,
    // 묶음 구분자와 같은 글자는 소수점으로 받지 않는다(예: de-DE의 ".").
    allowedDecimalSeparators: [decimalSeparator, "."].filter((char) => char !== groupSeparator),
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
