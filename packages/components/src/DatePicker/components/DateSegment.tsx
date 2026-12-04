"use client";

import { useRef, type ReactElement } from "react";
import { mergeProps, useDateSegment } from "react-aria";
import type { DateFieldState, DateSegment as DateSegmentValue } from "react-stately";

import { cn } from "../../_internal/libs/cn";
import { segmentCaretClass, segmentClass, yearSegmentClass } from "../constants/datePickerClass";
import { useSegmentEntry } from "../hooks/useSegmentEntry";

export interface DateSegmentProps {
  readonly segment: DateSegmentValue;
  readonly state: DateFieldState;
  /** 빈 칸에 보일 형식 토큰(`yyyy`·`MM`·`dd`) */
  readonly placeholder: string;
  /** React Aria 검사와 별개로 앱이 정한 오류 */
  readonly invalid: boolean;
  /** 칸에 숫자를 치기 시작하면 `true`, 칸 입력이 끝나거나 칸을 떠나면 `false`로 부른다. */
  readonly onEntryChange: (entering: boolean) => void;
}

/** 연·월·일 중 한 칸(`spinbutton`). 이름은 React Aria가 locale 문구(`년` 등)와 label로 붙인다. */
export function DateSegment({
  segment,
  state,
  placeholder,
  invalid,
  onEntryChange,
}: DateSegmentProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const { segmentProps } = useDateSegment(segment, state, ref);
  const { entryProps, entered } = useSegmentEntry(segment, state, ref, onEntryChange);

  return (
    <div
      {...mergeProps(segmentProps, entryProps)}
      // 앱 오류는 React Aria 검증에 넘기지 않는다. 넘기면 native 검증이 폼 제출을 막는다(Combobox와 같다).
      aria-invalid={invalid || segmentProps["aria-invalid"] === "true" ? "true" : undefined}
      ref={ref}
      data-segment=""
      className={cn(segmentClass, segmentCaretClass, segment.type === "year" && yearSegmentClass)}
    >
      {/* 치는 중에는 친 숫자 그대로 보이고, 칸 입력이 끝나거나 칸을 떠나면 0을 채운다. */}
      {entered || (segment.isPlaceholder ? placeholder : segment.text)}
    </div>
  );
}
