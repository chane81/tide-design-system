import { numericFormatter } from "react-number-format";

import type { NumberFormatOptions } from "../types";
import { applyMask, maskDigits, sortMasks } from "./maskFormat";
import { toLibraryNumericOptions, toNumericString } from "./numericFormat";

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

  return numericFormatter(numStr, toLibraryNumericOptions(options));
}
