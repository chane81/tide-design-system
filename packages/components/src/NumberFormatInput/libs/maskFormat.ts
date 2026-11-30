const slotChar = "#";

function slotCount(mask: string): number {
  return mask.split(slotChar).length - 1;
}

/** 자릿수가 적은 틀부터 늘어놓는다. */
export function sortMasks(mask: string | readonly string[]): readonly string[] {
  const masks = typeof mask === "string" ? [mask] : mask;

  return [...masks].sort((a, b) => slotCount(a) - slotCount(b));
}

/** 틀이 받을 수 있는 최대 자릿수 */
export function maxMaskDigits(masks: readonly string[]): number {
  return Math.max(0, ...masks.map(slotCount));
}

/** 숫자가 아닌 글자를 뺀다. 전각 숫자(`１`)는 반각으로 바꾼다. */
export function maskDigits(text: string): string {
  return text
    .replace(/[０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0))
    .replace(/\D/g, "");
}

/**
 * `sortMasks` 결과로 숫자를 틀에 채운다. 비어 있는 자리 앞의 고정 글자는 쓰지 않는다.
 * 그래야 지울 때 caret이 고정 글자에 걸리지 않는다.
 */
export function applyMask(digits: string, masks: readonly string[]): string {
  const mask = masks.find((candidate) => slotCount(candidate) >= digits.length) ?? masks.at(-1);
  if (!mask || digits === "") return "";

  let result = "";
  let index = 0;
  for (const char of mask) {
    if (char === slotChar) {
      const digit = digits[index];
      if (digit === undefined) break;
      result += digit;
      index += 1;
    } else {
      if (index >= digits.length && index < slotCount(mask)) break;
      result += char;
    }
  }

  return result;
}
