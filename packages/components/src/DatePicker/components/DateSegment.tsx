"use client";

import { useRef, type ReactElement } from "react";
import { useDateSegment } from "react-aria";
import type { DateFieldState, DateSegment as DateSegmentValue } from "react-stately";

import { segmentClass } from "../constants/datePickerClass";

export interface DateSegmentProps {
  readonly segment: DateSegmentValue;
  readonly state: DateFieldState;
  /** 빈 칸에 보일 형식 토큰(`yyyy`·`MM`·`dd`) */
  readonly placeholder: string;
}

/** 연·월·일 중 한 칸(`spinbutton`). 이름은 React Aria가 locale 문구(`년` 등)와 label로 붙인다. */
export function DateSegment({ segment, state, placeholder }: DateSegmentProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const { segmentProps } = useDateSegment(segment, state, ref);

  return (
    <div {...segmentProps} ref={ref} data-segment="" className={segmentClass}>
      {segment.isPlaceholder ? placeholder : segment.text}
    </div>
  );
}
