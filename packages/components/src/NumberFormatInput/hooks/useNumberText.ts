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
  /** 콜백에 보냈지만 부모가 아직 돌려주지 않은 변경. 보낸 순서대로 둔다. */
  readonly pending: readonly Pick<NumberTextChange, "value" | "digits">[];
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
  /** 조합 중인 글자를 보여 주는지 */
  readonly isDraft: boolean;
  /** 마지막으로 확정한 화면 글자 */
  readonly committedText: RefObject<string>;
  /** 폼에 제출할 글자. 조합 중인 글자는 넣지 않는다. */
  readonly formValue: string;
  /** 처음 받은 값(`value ?? defaultValue`)으로 되돌리고 알린다. 폼 reset에 쓴다. */
  readonly reset: () => void;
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

    return { text, digits: formatter.parse(text), pending: [], outside: value, formatterKey };
  };

  const [initial] = useState(() => value ?? defaultValue);
  const [stored, setStored] = useState<TextState>(() => fromOutside(initial));
  let state = stored;
  if (state.formatterKey !== formatterKey) {
    const text = formatter.format(state.digits);
    state = { ...state, text, digits: formatter.parse(text), formatterKey };
  }
  if (value !== undefined && !Object.is(value, state.outside)) {
    // 같은 값이 여럿이면 먼저 보낸 것으로 본다. 나중 것으로 보면 뒤늦게 올 값이 친 글자를 덮는다(ADR 0043).
    const returned = state.pending.findIndex(
      (change) => Object.is(change.value, value) || Object.is(change.digits, value),
    );
    // 부모가 여러 변경을 묶으면 중간 값은 오지 않으므로 앞의 것까지 뺀다.
    state =
      returned === -1
        ? fromOutside(value)
        : { ...state, outside: value, pending: state.pending.slice(returned + 1) };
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
      pending: [...previous.pending.slice(-50), { value: next, digits }],
    }));
    onValueChange?.({ value: next, formattedValue: text, digits });
  };

  return {
    text: draft ?? state.text,
    isDraft: draft !== null,
    committedText,
    formValue: formatter.toFormValue(state.digits),
    reset: () => commit(fromOutside(initial).text),
    onCompositionChange,
    onInput: (event) => {
      // 조합 중인 글자는 React가 되돌리지 않게 화면 글자로만 둔다.
      if (composing.current) setDraft(event.currentTarget.value);
      else commit(event.currentTarget.value);
    },
  };
}
