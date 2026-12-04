"use client";

import { isToday, type CalendarDate } from "@internationalized/date";
import { useRef, type ReactElement } from "react";
import { useCalendarCell } from "react-aria";
import type { CalendarState } from "react-stately";

import { calendarCellClass, calendarDayClass } from "../constants/calendarClass";

export interface CalendarCellProps {
  state: CalendarState;
  date: CalendarDate;
}

/** 달력 grid의 칸 하나. 보이는 달 밖의 날짜는 숨긴다. */
export function CalendarCell({ state, date }: CalendarCellProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const {
    cellProps,
    buttonProps,
    isSelected,
    isDisabled,
    isUnavailable,
    isOutsideVisibleRange,
    formattedDate,
  } = useCalendarCell({ date }, state, ref);

  return (
    <td {...cellProps} className={calendarCellClass}>
      <div
        {...buttonProps}
        ref={ref}
        hidden={isOutsideVisibleRange}
        data-selected={isSelected || undefined}
        data-today={isToday(date, state.timeZone) || undefined}
        data-unavailable={isUnavailable || undefined}
        data-disabled={isDisabled || undefined}
        className={calendarDayClass}
      >
        {formattedDate}
      </div>
    </td>
  );
}
