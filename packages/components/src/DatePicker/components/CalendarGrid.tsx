"use client";

import type { ReactElement } from "react";
import { useCalendarGrid } from "react-aria";
import type { CalendarState } from "react-stately";

import {
  calendarCellClass,
  calendarGridClass,
  calendarWeekdayClass,
} from "../constants/calendarClass";
import { CalendarCell } from "./CalendarCell";

export interface CalendarGridProps {
  state: CalendarState;
}

/** 한 달 날짜 표. 주 시작 요일은 locale이 정한다(`ko-KR-u-fw-mon`이면 월요일). */
export function CalendarGrid({ state }: CalendarGridProps): ReactElement {
  const { gridProps, headerProps, weekDays, weeksInMonth } = useCalendarGrid({}, state);

  return (
    <table {...gridProps} className={calendarGridClass}>
      <thead {...headerProps}>
        <tr>
          {weekDays.map((day, index) => (
            <th key={index} className={calendarWeekdayClass}>
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: weeksInMonth }, (_, weekIndex) => (
          <tr key={weekIndex}>
            {state
              .getDatesInWeek(weekIndex)
              .map((date, index) =>
                date ? (
                  <CalendarCell key={index} state={state} date={date} />
                ) : (
                  <td key={index} className={calendarCellClass} />
                ),
              )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
