"use client";
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";

import type { NumberFormatter } from "../types";

type Outside = number | string | null | undefined;

export interface NumberTextChange {
  value: number | null;
  formattedValue: string;
  digits: string;
}

interface TextState {
  /** 확정한 화면 글자 */
  readonly text: string;
  readonly digits: string;
  /** 바깥 값이 바뀐 뒤 콜백에 보낸 `value`·`digits`. 부모가 이 중 하나를 늦게 돌려줘도 친 글자를 지킨다. */
  readonly sent: readonly (number | string | null)[];
  /** 마지막으로 받은 바깥 `value` */
  readonly outside: Outside;
  readonly formatterKey: string;
}

interface NumberTextOptions {
  readonly formatter: NumberFormatter;
  /** 포맷 옵션이 바뀌었는지 비교하는 값 */
  readonly formatterKey: string;
  readonly value: Outside;
  readonly defaultValue: Outside;
  readonly onValueChange: ((change: NumberTextChange) => void) | undefined;
}

export interface NumberText {
  /** 입력 칸에 넘길 글자. 조합 중에는 조합 중인 글자다. */
  readonly text: string;
  /** 마지막으로 확정한 화면 글자 */
  readonly committedText: RefObject<string>;
  readonly onCompositionChange: (composing: boolean) => void;
  readonly onInput: (event: FormEvent<HTMLInputElement>) => void;
}

/** 화면 글자와 바깥 `value`를 맞추고 사용자가 바꾼 값만 알린다. 조합 중에는 알리지 않는다. */
export function useNumberText({
  formatter,
  formatterKey,
  value,
  defaultValue,
  onValueChange,
}: NumberTextOptions): NumberText {
  const fromOutside = (next: Outside): TextState => {
    const text =
      next === null || next === undefined ? "" : formatter.format(formatter.fromValue(next));

    return { text, digits: formatter.parse(text), sent: [], outside: value, formatterKey };
  };

  const [stored, setStored] = useState<TextState>(() => fromOutside(value ?? defaultValue));
  let state = stored;
  if (state.formatterKey !== formatterKey) {
    const text = formatter.format(state.digits);
    state = { ...state, text, digits: formatter.parse(text), formatterKey };
  }
  if (value !== undefined && !Object.is(value, state.outside)) {
    const echoed = state.sent.some((sent) => Object.is(sent, value));
    state = echoed ? { ...state, outside: value } : fromOutside(value);
  }
  if (state !== stored) setStored(state);

  const [draft, setDraft] = useState<string | null>(null);
  const composing = useRef(false);
  const committedText = useRef(state.text);
  const onCompositionChange = useCallback((next: boolean) => {
    composing.current = next;
  }, []);
  useLayoutEffect(() => {
    committedText.current = state.text;
  }, [state.text]);

  const commit = (text: string): void => {
    setDraft(null);
    if (text === committedText.current) return;
    committedText.current = text;
    const digits = formatter.parse(text);
    const next = formatter.toValue(digits);
    setStored((previous) => ({
      ...previous,
      text,
      digits,
      sent: [...previous.sent.slice(-50), next, digits],
    }));
    onValueChange?.({ value: next, formattedValue: text, digits });
  };

  return {
    text: draft ?? state.text,
    committedText,
    onCompositionChange,
    onInput: (event) => {
      // 조합 중인 글자는 React가 되돌리지 않게 화면 글자로만 둔다.
      if (composing.current) setDraft(event.currentTarget.value);
      else commit(event.currentTarget.value);
    },
  };
}
