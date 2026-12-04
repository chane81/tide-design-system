"use client";

import { GregorianCalendar, toCalendarDate } from "@internationalized/date";
import { ChevronLeftIcon, ChevronRightIcon } from "@tide-design/icons";
import { useMemo, useRef, useState, type ReactElement } from "react";
import { useButton, useCalendar, useLocale, type AriaCalendarProps } from "react-aria";
import { useCalendarState, type DateValue } from "react-stately";

import { IconButton } from "../../IconButton/IconButton";
import { calendarClass, calendarHeaderClass, calendarTitleClass } from "../constants/calendarClass";
import { parseIsoDate, toIsoDate } from "../libs/isoDate";
import { CalendarGrid } from "./CalendarGrid";

export interface CalendarProps {
  /** 고른 날(ISO `YYYY-MM-DD`). 고르지 않았으면 `null`. */
  value: string | null;
  /** 날짜를 고르면 ISO `YYYY-MM-DD`로 불린다. */
  onValueChange: (value: string) => void;
  /** 고를 수 있는 첫날(ISO). 이전 날은 막히고 포커스도 가지 않는다. */
  min?: string;
  /** 고를 수 있는 마지막 날(ISO). */
  max?: string;
  /** `true`를 돌려준 날은 포커스는 가지만 고를 수 없다. 인자는 ISO 문자열이다. */
  isDateUnavailable?: (date: string) => boolean;
  /** 값이 없을 때 처음 포커스할 날(ISO). 기본값은 오늘. */
  referenceDate?: string;
  /** 처음 그릴 때 날짜 칸에 포커스한다. */
  autoFocus?: boolean;
}

// 서기력만 쓴다. 전체 달력 체계를 import하는 createCalendar보다 작다(ADR 0045).
const createCalendar = (): GregorianCalendar => new GregorianCalendar();

/** DatePicker Popover 안의 달력. 머리(제목·이전/다음 달)와 날짜 grid. */
export function Calendar({
  value,
  onValueChange,
  min,
  max,
  isDateUnavailable,
  referenceDate,
  autoFocus = false,
}: CalendarProps): ReactElement {
  const { locale } = useLocale();
  const selected = useMemo(() => parseIsoDate(value), [value]);
  const minValue = useMemo(() => parseIsoDate(min), [min]);
  const maxValue = useMemo(() => parseIsoDate(max), [max]);
  const reference = useMemo(() => parseIsoDate(referenceDate), [referenceDate]);

  const calendarProps: AriaCalendarProps<DateValue> = {
    value: selected,
    onChange: (date) => onValueChange(toIsoDate(toCalendarDate(date))),
    minValue,
    maxValue,
    isDateUnavailable: isDateUnavailable
      ? (date) => isDateUnavailable(toIsoDate(toCalendarDate(date)))
      : undefined,
    // 값이 있으면 그 날에 포커스해야 하므로 기준일은 빈 값일 때만 넘긴다.
    defaultFocusedValue: selected ? undefined : reference,
    autoFocus,
  };
  const state = useCalendarState({ ...calendarProps, locale, createCalendar });
  // 열린 채 칸에 친 값이 바뀌면 그 달을 보인다. React Aria는 값이 바뀌어도 포커스 날을 옮기지 않는다.
  const [shownValue, setShownValue] = useState(selected);
  if (selected !== shownValue) {
    setShownValue(selected);
    if (selected) state.setFocusedDate(selected);
  }
  const {
    calendarProps: rootProps,
    prevButtonProps,
    nextButtonProps,
    title,
  } = useCalendar(calendarProps, state);

  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const { buttonProps: prevProps } = useButton(prevButtonProps, prevRef);
  const { buttonProps: nextProps } = useButton(nextButtonProps, nextRef);

  return (
    <div {...rootProps} className={calendarClass}>
      <div className={calendarHeaderClass}>
        <IconButton
          {...prevProps}
          ref={prevRef}
          aria-label={prevButtonProps["aria-label"] ?? ""}
          variant="ghost"
          color="neutral"
          size="sm"
        >
          <ChevronLeftIcon />
        </IconButton>
        <h2 className={calendarTitleClass}>{title}</h2>
        <IconButton
          {...nextProps}
          ref={nextRef}
          aria-label={nextButtonProps["aria-label"] ?? ""}
          variant="ghost"
          color="neutral"
          size="sm"
        >
          <ChevronRightIcon />
        </IconButton>
      </div>
      <CalendarGrid state={state} />
    </div>
  );
}
