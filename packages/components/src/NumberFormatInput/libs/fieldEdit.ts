/** 입력 칸의 글자와 선택 범위 */
export interface FieldState {
  readonly value: string;
  readonly selection: readonly [from: number, to: number];
}

/** `from`부터 `to` 앞까지를 `text`로 바꾸는 변경 */
export interface FieldEdit {
  readonly from: number;
  readonly to: number;
  readonly text: string;
}

/** `before`가 `after`로 바뀔 때 고친 범위와 새로 들어간 글자. 같은 숫자가 이어져도 맞도록 바뀐 뒤의 커서로 끝을 정한다. */
export function findEdit(before: FieldState, after: FieldState): FieldEdit {
  const tail = after.value.slice(after.selection[1]);
  let tailLength = tail.length;
  if (!before.value.endsWith(tail)) {
    tailLength = 0;
    while (
      tailLength < Math.min(before.value.length, after.value.length) &&
      before.value.at(-1 - tailLength) === after.value.at(-1 - tailLength)
    ) {
      tailLength += 1;
    }
  }
  const to = before.value.length - tailLength;
  const afterEnd = after.value.length - tailLength;
  const limit = Math.min(before.selection[0], to, afterEnd);
  let from = 0;
  while (from < limit && before.value.charAt(from) === after.value.charAt(from)) from += 1;

  return { from, to, text: after.value.slice(from, afterEnd) };
}

/** `beforeinput`이 알려 준 변경. 선택이 없으면 Backspace는 앞 글자, Delete는 뒤 글자를 지운다. */
export function intendedEdit(
  inputType: string,
  data: string | null,
  { value, selection: [from, to] }: FieldState,
): FieldEdit {
  if (inputType.startsWith("insert")) return { from, to, text: data ?? "" };
  if (from !== to) return { from, to, text: "" };

  return inputType === "deleteContentForward"
    ? { from, to: Math.min(to + 1, value.length), text: "" }
    : { from: Math.max(from - 1, 0), to, text: "" };
}
