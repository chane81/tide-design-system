import type { MaskitoOptions, MaskitoPostprocessor, MaskitoPreprocessor } from "@maskito/core";

import type { NumberFormatter } from "../types";
import { applyMask, maskDigits, maxMaskDigits, sortMasks } from "./maskFormat";

const slotCount = (mask: string): number => mask.split("#").length - 1;

/** 앞에서부터 숫자 `count`개를 지난 위치 */
function indexAfterDigits(text: string, count: number): number {
  let seen = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (seen === count) return index;
    if (/\d/.test(text.charAt(index))) seen += 1;
  }

  return text.length;
}

/** 패턴 모드 포맷 규칙. 틀은 `applyMask`로 채워 `formatNumber`와 같은 글자를 만든다. */
export function createMaskFormatter(mask: string | readonly string[]): NumberFormatter {
  const masks = sortMasks(mask);
  const maxDigits = maxMaskDigits(masks);
  const format = (digits: string): string => applyMask(digits.slice(0, maxDigits), masks);

  const digitsOnly: MaskitoPreprocessor = ({ elementState, data }, actionType) => {
    if (actionType !== "insert") return { elementState, data };
    const { value, selection } = elementState;
    const [from, to] = selection;
    const digits = maskDigits(data);
    const total = maskDigits(value.slice(0, from) + value.slice(to)).length + digits.length;

    // 자릿수를 넘는 입력은 통째로 받지 않는다. 뒤 숫자를 밀어내지 않는다.
    return digits === "" || total > maxDigits
      ? { elementState: { value, selection: [to, to] }, data: "" }
      : { elementState, data: digits };
  };

  const fillMask: MaskitoPostprocessor = ({ value, selection }) => {
    const text = format(maskDigits(value));
    if (text === value) return { value, selection };
    const move = (index: number): number =>
      indexAfterDigits(text, maskDigits(value.slice(0, index)).length);

    return { value: text, selection: [move(selection[0]), move(selection[1])] };
  };

  const maskOptions: MaskitoOptions = {
    mask: ({ value }) => {
      const count = maskDigits(value).length;
      const current = masks.find((item) => slotCount(item) >= count) ?? masks.at(-1) ?? "";

      return Array.from(current, (char) => (char === "#" ? /\d/ : char));
    },
    preprocessors: [digitsOnly],
    postprocessors: [fillMask],
  };

  return {
    maskOptions,
    format,
    parse: maskDigits,
    toValue: (digits) => (digits === "" ? null : Number(digits)),
    toFormValue: (digits) => digits,
    fromValue: (value) => maskDigits(String(value)),
    accepts: (text) => maskDigits(text) !== "",
  };
}
