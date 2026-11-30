"use client";
import { useRef, type CompositionEventHandler, type FormEventHandler } from "react";

interface CompositionGuardHandlers {
  onCompositionStart?: CompositionEventHandler<HTMLInputElement> | undefined;
  onInput?: FormEventHandler<HTMLInputElement> | undefined;
}

/** IME 조합 중인 글자를 지워 조합 직전 값으로 되돌린다. 넘긴 처리기는 되돌린 뒤 부른다. */
export function useNumberCompositionGuard({
  onCompositionStart,
  onInput,
}: CompositionGuardHandlers): CompositionGuardHandlers {
  const valueBeforeComposition = useRef("");

  return {
    onCompositionStart: (event) => {
      valueBeforeComposition.current = event.currentTarget.value;
      onCompositionStart?.(event);
    },
    // composition 이벤트와 조합 중 beforeinput은 취소되지 않아 값을 되돌린다.
    // onInput이 onChange보다 먼저 불려 포맷 처리(onChange)는 되돌린 값을 읽는다.
    onInput: (event) => {
      if ((event.nativeEvent as InputEvent).isComposing) {
        event.currentTarget.value = valueBeforeComposition.current;
      }
      onInput?.(event);
    },
  };
}
