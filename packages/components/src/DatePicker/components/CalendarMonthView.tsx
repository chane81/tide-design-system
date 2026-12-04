"use client";

import { CalendarDate } from "@internationalized/date";
import { ChevronsLeftIcon, ChevronsRightIcon } from "@tide-design/icons";
import type { ReactElement } from "react";
import { useDateFormatter } from "react-aria";

import { Button } from "../../Button/Button";
import { calendarHeaderClass, calendarTitleButtonClass } from "../constants/calendarClass";
import { clampKey, fromMonthKey, monthKey } from "../libs/calendarPicker";
import type { CalendarPickerItem } from "../types";
import { CalendarNavButton } from "./CalendarNavButton";
import { CalendarPickerGrid } from "./CalendarPickerGrid";

export interface CalendarMonthViewProps {
  /** 포커스할 달(`monthKey`). 이 달이 든 해를 보인다. */
  focusedKey: number;
  onFocusedKeyChange: (key: number) => void;
  /** 값의 달(`monthKey`). 값이 없으면 `null`. */
  selectedKey: number | null;
  minKey: number;
  maxKey: number;
  timeZone: string;
  onSelect: (key: number) => void;
  onYearPress: () => void;
}

/** 월 화면. 한 해의 12달을 3열 4줄로 보인다. 제목(해)을 누르면 연도 화면으로 간다. */
export function CalendarMonthView({
  focusedKey,
  onFocusedKeyChange,
  selectedKey,
  minKey,
  maxKey,
  timeZone,
  onSelect,
  onYearPress,
}: CalendarMonthViewProps): ReactElement {
  const monthFormatter = useDateFormatter({ month: "short", timeZone });
  const yearFormatter = useDateFormatter({ year: "numeric", timeZone });
  const { year } = fromMonthKey(focusedKey);
  const start = monthKey({ year, month: 1 });
  const title = yearFormatter.format(new CalendarDate(year, 1, 1).toDate(timeZone));
  const items: CalendarPickerItem[] = Array.from({ length: 12 }, (_, index) => ({
    key: start + index,
    label: monthFormatter.format(new CalendarDate(year, index + 1, 1).toDate(timeZone)),
    isOutside: false,
    isDisabled: start + index < minKey || start + index > maxKey,
    isSelected: start + index === selectedKey,
  }));
  const moveYear = (offset: number): void =>
    onFocusedKeyChange(clampKey(focusedKey + offset, minKey, maxKey));

  return (
    <>
      <div className={calendarHeaderClass}>
        <CalendarNavButton
          aria-label="이전 해"
          isDisabled={start - 1 < minKey}
          onPress={() => moveYear(-12)}
        >
          <ChevronsLeftIcon />
        </CalendarNavButton>
        {/* 포커스가 머리 버튼에 있을 때 바뀐 해를 알린다. */}
        <h2 aria-live="polite">
          <Button
            variant="ghost"
            color="neutral"
            size="sm"
            noPressScale
            className={calendarTitleButtonClass}
            aria-label={`${title}, 연도 고르기`}
            onClick={onYearPress}
          >
            {title}
          </Button>
        </h2>
        <CalendarNavButton
          aria-label="다음 해"
          isDisabled={start + 12 > maxKey}
          onPress={() => moveYear(12)}
        >
          <ChevronsRightIcon />
        </CalendarNavButton>
      </div>
      <CalendarPickerGrid
        aria-label={`월, ${title}`}
        items={items}
        focusedKey={focusedKey}
        onFocusedKeyChange={onFocusedKeyChange}
        onSelect={onSelect}
        range={{ blockStart: start, page: 12, min: minKey, max: maxKey }}
      />
    </>
  );
}
