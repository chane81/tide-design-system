/** 숫자를 오른쪽부터 `size`자리씩 나눈다(`1234567`, 3 → `1`, `234`, `567`). `size`가 `0`이면 나누지 않는다. */
export function splitDigits(digits: string, size: number): string[] {
  if (size === 0) return [digits];
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= size) {
    groups.unshift(digits.slice(Math.max(end - size, 0), end));
  }

  return groups;
}
