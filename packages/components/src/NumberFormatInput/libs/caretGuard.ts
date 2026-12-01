import type { MaskitoElement, MaskitoPlugin } from "@maskito/core";
import { maskitoCaretGuard } from "@maskito/kit";

type Range = [from: number, to: number];

export interface CaretGuard {
  readonly plugin: MaskitoPlugin;
  /** 커서가 범위를 벗어났으면 바로 옮긴다. */
  readonly limitCaret: (element: MaskitoElement) => void;
}

/**
 * 커서를 `getCaretRange`의 범위 안에 둔다. 선택은 제한하지 않아 전체를 선택해 복사할 수 있다.
 * Chromium은 `selectionchange`를 다음 글자보다 늦게 보낼 수 있어 `keydown`에서도 옮긴다(ADR 0043).
 */
export function createCaretGuard(getCaretRange: (value: string) => Range): CaretGuard {
  const getLimits = (value: string, [from, to]: readonly [from: number, to: number]): Range =>
    from === to ? getCaretRange(value) : [0, value.length];

  const limitCaret = (element: MaskitoElement): void => {
    const from = element.selectionStart ?? 0;
    const [start, end] = getLimits(element.value, [from, element.selectionEnd ?? from]);
    const next = Math.min(Math.max(from, start), end);
    if (next !== from) element.setSelectionRange(next, next);
  };

  return {
    limitCaret,
    plugin: (element, options) => {
      const stop = maskitoCaretGuard(getLimits)(element, options);
      const onKeyDown = (event: KeyboardEvent): void => {
        if (!event.isComposing) limitCaret(element);
      };
      element.addEventListener("keydown", onKeyDown, { capture: true });

      return () => {
        stop?.();
        element.removeEventListener("keydown", onKeyDown, { capture: true });
      };
    },
  };
}
