"use client";

import type { ReactElement } from "react";
import { useDateFormatter } from "react-aria";
import type { CalendarState } from "react-stately";

import { Button } from "../../Button/Button";
import { calendarTitleButtonClass, calendarTitleButtonsClass } from "../constants/calendarClass";
import { splitYearMonthTitle } from "../libs/calendarPicker";

export interface CalendarTitleProps {
  state: CalendarState;
  onYearPress: () => void;
  onMonthPress: () => void;
}

/** 날짜 화면 제목. 연도·월 부분이 각각 연도·월 화면을 여는 버튼이다. 순서는 locale을 따른다. */
export function CalendarTitle({
  state,
  onYearPress,
  onMonthPress,
}: CalendarTitleProps): ReactElement {
  const formatter = useDateFormatter({ year: "numeric", month: "long", timeZone: state.timeZone });
  const parts = splitYearMonthTitle(
    formatter.formatToParts(state.visibleRange.start.toDate(state.timeZone)),
  );

  return (
    <h2 className={calendarTitleButtonsClass}>
      {parts.map((part, index) =>
        part.type === "literal" ? (
          <span key={index}>{part.text}</span>
        ) : (
          <Button
            key={part.type}
            variant="ghost"
            color="neutral"
            size="sm"
            noPressScale
            className={calendarTitleButtonClass}
            aria-label={`${part.text}, ${part.type === "year" ? "연도" : "월"} 고르기`}
            onClick={part.type === "year" ? onYearPress : onMonthPress}
          >
            {part.text}
          </Button>
        ),
      )}
    </h2>
  );
}
