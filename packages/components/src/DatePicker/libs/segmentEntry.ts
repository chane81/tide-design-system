// useDateSegment(react-aria 3.53.1)가 다음 칸으로 넘어가는 조건을 그대로 따른다. 버전을 올리면 다시 맞춘다.

/**
 * 숫자 칸에 `key`를 친 뒤 이어 칠 자릿수. 칸 입력이 끝났으면 `""`, 받지 않는 키면 `null`.
 * 자릿수가 최댓값 자릿수에 닿거나, 숫자를 하나 더 붙이면 최댓값을 넘을 때 끝난다.
 */
export function enterSegmentDigit(
  entered: string,
  key: string,
  maxValue: number | undefined,
): string | null {
  const next = entered + key;
  if (!/^\d+$/.test(next)) return null;
  if (maxValue === undefined) return next;
  const done = Number(`${Number(next)}0`) > maxValue || next.length >= String(maxValue).length;

  return done ? "" : next;
}

/** Backspace·Delete 뒤 이어 칠 자릿수. 남은 값이 없거나 0이면 `""`. */
export function eraseSegmentDigit(text: string): string {
  if (!/^\d+$/.test(text)) return "";
  const next = text.slice(0, -1);

  return Number(next) === 0 ? "" : next;
}
