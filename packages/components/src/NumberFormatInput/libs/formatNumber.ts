import { numericFormatter } from "react-number-format";

import type { NumberFormatOptions, NumericFormatOptions } from "../types";
import { applyMask, maskDigits, sortMasks } from "./maskFormat";
import { resolveSeparators, toNumericString } from "./numericFormat";
import { splitDigits } from "./splitDigits";

/**
 * 값을 `NumberFormatInput`과 같은 옵션으로 포맷한 글자. 표·카드의 금액처럼 보여 주기만 할 때 쓴다.
 * 숫자 문자열(`digits`)도 받는다. `null`·`undefined`·`NaN`은 빈 문자열이다.
 */
export function formatNumber(
  value: number | string | null | undefined,
  options: NumberFormatOptions = {},
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";

  if (options.mask !== undefined) {
    return applyMask(maskDigits(String(value)), sortMasks(options.mask));
  }

  const numStr = typeof value === "number" ? toNumericString(value, options.decimalPlaces) : value;

  return formatNumeric(numStr, options);
}

/**
 * react-number-format은 정해진 묶음만 지원해 소수 자리·부호만 맡기고, 묶음은 Tide가 한다.
 * prefix·suffix 안의 숫자나 점을 건드리지 않도록 묶은 뒤에 붙인다.
 */
function formatNumeric(numStr: string, options: NumericFormatOptions): string {
  if (numStr === "" || numStr === "-") return numStr;
  const { prefix = "", suffix = "", allowNegative = false } = options;
  const { groupSize, group, decimal } = resolveSeparators(options);
  const plain = numericFormatter(numStr, {
    decimalScale: options.decimalPlaces,
    fixedDecimalScale: options.fixedDecimalPlaces ?? false,
    allowNegative,
    decimalSeparator: ".",
  });
  const sign = allowNegative && plain.startsWith("-") ? "-" : "";
  const [integer = "", fraction] = plain.slice(sign.length).split(".");
  // 앞자리 0은 묶지 않는다.
  const [zeros = ""] = /^[^1-9]*/.exec(integer) ?? [];
  const grouped = integer
    .slice(zeros.length)
    .replace(/\d+/g, (digits) => splitDigits(digits, groupSize).join(group));

  return `${sign}${prefix}${zeros}${grouped}${fraction === undefined ? "" : `${decimal}${fraction}`}${suffix}`;
}
