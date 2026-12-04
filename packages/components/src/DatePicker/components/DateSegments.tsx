"use client";

import { GregorianCalendar } from "@internationalized/date";
import { useRef, type ReactElement } from "react";
import { useDateField, useLocale, type AriaDatePickerProps } from "react-aria";
import { useDateFieldState, type DateValue } from "react-stately";

import { separatorClass } from "../constants/datePickerClass";
import type { DateFormatPart } from "../libs/dateFormat";
import { DateSegment } from "./DateSegment";

export interface DateSegmentsProps {
  /** `useDatePicker`의 `fieldProps` */
  readonly fieldProps: AriaDatePickerProps<DateValue>;
  /** `format`을 읽은 조각. 칸 순서와 구분자를 정한다. */
  readonly parts: readonly DateFormatPart[];
  /** Field·`invalid` 오류. 칸의 `aria-invalid`에 더한다. */
  readonly invalid: boolean;
  /** 칸에 숫자를 치는 중인지 바뀌면 부른다. */
  readonly onEntryChange: (entering: boolean) => void;
}

const createCalendar = (): GregorianCalendar => new GregorianCalendar();

const placeholders = { year: "yyyy", month: "MM", day: "dd" } as const;

/**
 * 연·월·일 칸과 폼 제출용 숨은 input. locale이 만든 칸 중 literal은 버리고 `format` 순서로 그린다(ADR 0045).
 * 구분자는 스크린리더에서 숨긴다. 칸 이름(`년`·`월`·`일`)이 대신 읽힌다.
 */
export function DateSegments({
  fieldProps,
  parts,
  invalid,
  onEntryChange,
}: DateSegmentsProps): ReactElement {
  const { locale } = useLocale();
  const state = useDateFieldState({
    ...fieldProps,
    locale,
    createCalendar,
    shouldForceLeadingZeros: true,
  });
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { fieldProps: segmentsProps, inputProps } = useDateField(
    { ...fieldProps, inputRef },
    state,
    ref,
  );

  return (
    <div {...segmentsProps} ref={ref} className="flex items-center">
      {parts.map((part, index) => {
        if (part.type === "literal") {
          return (
            <span key={index} aria-hidden="true" className={separatorClass}>
              {part.text}
            </span>
          );
        }
        const segment = state.segments.find((candidate) => candidate.type === part.type);
        if (!segment) return null;

        return (
          <DateSegment
            key={index}
            segment={segment}
            state={state}
            placeholder={placeholders[part.type]}
            invalid={invalid}
            onEntryChange={onEntryChange}
          />
        );
      })}
      <input {...inputProps} ref={inputRef} />
    </div>
  );
}
