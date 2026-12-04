"use client";

import { ChevronsLeftIcon, ChevronsRightIcon } from "@tide-design/icons";
import type { ReactElement } from "react";
import { useNumberFormatter } from "react-aria";

import { calendarHeaderClass, calendarTitleClass } from "../constants/calendarClass";
import { clampKey, decadeStart } from "../libs/calendarPicker";
import type { CalendarPickerItem } from "../types";
import { CalendarNavButton } from "./CalendarNavButton";
import { CalendarPickerGrid } from "./CalendarPickerGrid";

export interface CalendarYearViewProps {
  /** 포커스할 해. 이 해가 든 10년 묶음을 보인다. */
  focusedYear: number;
  onFocusedYearChange: (year: number) => void;
  /** 값의 해. 값이 없으면 `null`. */
  selectedYear: number | null;
  minYear: number;
  maxYear: number;
  onSelect: (year: number) => void;
}

/** 연도 화면. 10년 묶음에 앞뒤 해를 하나씩 더해 3열 4줄로 보인다. */
export function CalendarYearView({
  focusedYear,
  onFocusedYearChange,
  selectedYear,
  minYear,
  maxYear,
  onSelect,
}: CalendarYearViewProps): ReactElement {
  const formatter = useNumberFormatter({ useGrouping: false });
  const start = decadeStart(focusedYear);
  const title = `${formatter.format(start)}-${formatter.format(start + 9)}`;
  const items: CalendarPickerItem[] = Array.from({ length: 12 }, (_, index) => {
    const year = start - 1 + index;

    return {
      key: year,
      label: formatter.format(year),
      isOutside: year < start || year > start + 9,
      isDisabled: year < minYear || year > maxYear,
      isSelected: year === selectedYear,
    };
  });
  const moveDecade = (offset: number): void =>
    onFocusedYearChange(clampKey(focusedYear + offset, minYear, maxYear));

  return (
    <>
      <div className={calendarHeaderClass}>
        <CalendarNavButton
          aria-label="이전 10년"
          isDisabled={start - 1 < minYear}
          onPress={() => moveDecade(-10)}
        >
          <ChevronsLeftIcon />
        </CalendarNavButton>
        {/* 포커스가 머리 버튼에 있을 때 바뀐 묶음을 알린다. */}
        <h2 aria-live="polite" className={calendarTitleClass}>
          {title}
        </h2>
        <CalendarNavButton
          aria-label="다음 10년"
          isDisabled={start + 10 > maxYear}
          onPress={() => moveDecade(10)}
        >
          <ChevronsRightIcon />
        </CalendarNavButton>
      </div>
      <CalendarPickerGrid
        aria-label={`연도, ${title}`}
        items={items}
        focusedKey={focusedYear}
        onFocusedKeyChange={onFocusedYearChange}
        onSelect={onSelect}
        range={{ blockStart: start, page: 10, min: minYear, max: maxYear }}
      />
    </>
  );
}
