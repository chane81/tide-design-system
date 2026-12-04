"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import type { DatePickerState } from "react-stately";

export interface OpenOnFocusOptions {
  readonly state: DatePickerState;
  readonly groupRef: RefObject<HTMLElement | null>;
  readonly popoverRef: RefObject<HTMLElement | null>;
  /** `false`면 포커스로 열지 않는다(`disabled`·`readOnly`). */
  readonly enabled: boolean;
}

export interface OpenOnFocus {
  /** 칸 포커스로 열려 포커스가 칸에 있는 동안 `true`. Popover를 non-modal로 둔다. */
  readonly fieldMode: boolean;
  /** 달력 버튼 동작. 열고(이미 열렸으면 그대로) 달력 grid로 포커스를 옮기게 한다. */
  readonly openCalendar: () => void;
  /** group 요소에 펼친다. */
  readonly groupProps: {
    readonly onFocus: (event: FocusEvent<HTMLElement>) => void;
    readonly onBlur: (event: FocusEvent<HTMLElement>) => void;
    readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
    readonly onPointerDownCapture: (event: PointerEvent<HTMLElement>) => void;
  };
}

const isInside = (ref: RefObject<HTMLElement | null>, target: EventTarget | null): boolean =>
  target instanceof Node && ref.current?.contains(target) === true;

/** 세그먼트에 포커스가 새로 들어오거나 닫힌 입력 칸을 누르면 달력을 연다. 포커스는 칸에 그대로 둔다(ADR 0045). */
export function useOpenOnFocus({
  state,
  groupRef,
  popoverRef,
  enabled,
}: OpenOnFocusOptions): OpenOnFocus {
  const [fieldMode, setFieldMode] = useState(false);
  if (fieldMode && !state.isOpen) setFieldMode(false);

  // Popover 안에서 닫히면 FocusScope가 나중에(퇴장 뒤 rAF) 포커스를 돌려준다. 그 포커스로는 다시 열지 않는다.
  const restoringRef = useRef(false);
  useEffect(() => {
    if (state.isOpen || !isInside(popoverRef, document.activeElement)) return;
    restoringRef.current = true;
    const clear = (): void => {
      restoringRef.current = false;
    };
    // bubble 단계라 React의 group onFocus가 먼저 깃발을 읽는다.
    document.addEventListener("focusin", clear, { once: true });

    return () => document.removeEventListener("focusin", clear);
  }, [state.isOpen, popoverRef]);

  const openInField = (): void => {
    setFieldMode(true);
    state.setOpen(true);
  };

  return {
    fieldMode,
    openCalendar: () => {
      setFieldMode(false);
      state.setOpen(true);
    },
    groupProps: {
      onFocus: (event) => {
        if (restoringRef.current) {
          restoringRef.current = false;

          return;
        }
        if (!enabled || state.isOpen || !(event.target as Element).hasAttribute("data-segment")) {
          return;
        }
        if (isInside(groupRef, event.relatedTarget) || isInside(popoverRef, event.relatedTarget)) {
          return;
        }
        openInField();
      },
      // 포커스가 이미 칸에 있으면(Esc·날짜 선택 뒤) focus 이벤트가 없어 누름으로 연다. 칸의 press 처리가 전파를 막아 capture로 받는다.
      // 포커스가 밖에 있으면 onFocus에 맡긴다. 포커스보다 먼저 열면 닫힐 때 포커스를 바깥으로 돌려준다.
      onPointerDownCapture: (event) => {
        if (!enabled || state.isOpen || event.button !== 0) return;
        if (!isInside(groupRef, document.activeElement)) return;
        if ((event.target as Element).closest("button")) return;
        openInField();
      },
      onBlur: (event) => {
        // relatedTarget이 없으면(바깥 빈 곳 클릭, 창 전환) 바깥 클릭 처리에 맡긴다.
        const next = event.relatedTarget;
        if (!fieldMode || !state.isOpen || next === null) return;
        if (isInside(groupRef, next) || isInside(popoverRef, next)) return;
        state.close();
      },
      onKeyDown: (event) => {
        if (!fieldMode || !state.isOpen) return;
        if (event.key === "Escape") {
          event.preventDefault();
          state.close();
        }
        // 닫혀 있을 때처럼 Alt+↓·↑는 달력으로 들어간다. 이미 열려 있어 React Aria의 setOpen(true)는 할 일이 없다.
        if (event.altKey && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          setFieldMode(false);
        }
      },
    },
  };
}
