"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import type { DateFieldState, DateSegment } from "react-stately";

import { enterSegmentDigit, eraseSegmentDigit } from "../libs/segmentEntry";

export interface SegmentEntryProps {
  readonly onFocus: () => void;
  readonly onBlur: () => void;
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

export interface SegmentEntry {
  /** 칸에 펼칠 props */
  readonly entryProps: SegmentEntryProps;
  /** 치는 중인 숫자 그대로(`2`). 칸 입력이 끝났거나 치지 않았으면 `""`. */
  readonly entered: string;
}

// useSpinButton이 값을 한 번에 바꾸는 키. React Aria도 이 키에서 친 자릿수를 비운다.
const spinKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

/** 칸에 숫자를 치는 중인지 알린다. 칸 입력이 끝나거나 포커스가 칸을 떠나면 `false`로 부른다. */
export function useSegmentEntry(
  segment: DateSegment,
  state: DateFieldState,
  ref: RefObject<HTMLElement | null>,
  onEntryChange: (entering: boolean) => void,
): SegmentEntry {
  const enteredRef = useRef("");
  const [entered, setEntered] = useState("");
  const update = (next: string): void => {
    const was = enteredRef.current !== "";
    enteredRef.current = next;
    setEntered(next);
    if (was !== (next !== "")) onEntryChange(next !== "");
  };

  const onBeforeInput = useEffectEvent((event: InputEvent) => {
    if (state.isDisabled || state.isReadOnly || event.data == null) return;
    if (event.inputType.startsWith("delete") || event.inputType === "insertCompositionText") return;
    const next = enterSegmentDigit(enteredRef.current, event.data, segment.maxValue);
    if (next !== null) update(next);
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const listener = (event: InputEvent): void => onBeforeInput(event);
    // capture라 React Aria가 값을 바꾸는 listener보다 먼저 돌아 같은 렌더에 묶인다.
    element.addEventListener("beforeinput", listener, { capture: true });

    return () => element.removeEventListener("beforeinput", listener, { capture: true });
  }, [ref]);

  return {
    entered,
    entryProps: {
      onFocus: () => update(""),
      onBlur: () => update(""),
      onKeyDown: (event) => {
        if (event.key === "Backspace" || event.key === "Delete") {
          const editable = !state.isReadOnly && !segment.isPlaceholder;
          update(editable ? eraseSegmentDigit(enteredRef.current || segment.text) : "");
        } else if (spinKeys.has(event.key)) update("");
      },
    },
  };
}
