"use client";

import { GregorianCalendar, toCalendarDate, type CalendarDate } from "@internationalized/date";
import { ChevronLeftIcon, ChevronRightIcon } from "@tide-design/icons";
import { useMemo, useState, type KeyboardEvent, type ReactElement } from "react";
import { mergeProps, useCalendar, useLocale, type AriaCalendarProps } from "react-aria";
import { useCalendarState, type DateValue } from "react-stately";

import { maxYear, minYear } from "../constants/calendarPicker";
import { calendarClass, calendarHeaderClass } from "../constants/calendarClass";
import {
  clampKey,
  fromMonthKey,
  monthKey,
  shiftYearMonth,
  type YearMonth,
} from "../libs/calendarPicker";
import type { DatePickerOwnProps } from "../DatePicker";
import { toUnavailableMatcher } from "../libs/dateUnavailable";
import { parseIsoDate, toIsoDate } from "../libs/isoDate";
import { CalendarGrid } from "./CalendarGrid";
import { CalendarMonthView } from "./CalendarMonthView";
import { CalendarNavButton } from "./CalendarNavButton";
import { CalendarTitle } from "./CalendarTitle";
import { CalendarYearView } from "./CalendarYearView";

export interface CalendarProps {
  /** 고른 날(ISO `YYYY-MM-DD`). 고르지 않았으면 `null`. */
  value: string | null;
  /** 날짜를 고르면 ISO `YYYY-MM-DD`로 불린다. */
  onValueChange: (value: string) => void;
  /** 연도·월 화면에서 값의 해·달을 바꾸면 ISO로 불린다. 없으면 `onValueChange`를 부른다. */
  onPickerValueChange?: (value: string) => void;
  /** 고를 수 있는 첫날(ISO). 이전 날은 막히고 포커스도 가지 않는다. */
  min?: string;
  /** 고를 수 있는 마지막 날(ISO). */
  max?: string;
  /** 고를 수 없는 날(포커스는 간다). DatePicker `isDateUnavailable`과 같다. */
  isDateUnavailable?: DatePickerOwnProps["isDateUnavailable"];
  /** 값이 없을 때 처음 포커스할 날(ISO). 기본값은 오늘. */
  referenceDate?: string;
  /** 처음 그릴 때 날짜 칸에 포커스한다. */
  autoFocus?: boolean;
  /** 값을 바꾸지 않는다. 연도·월 화면은 보이는 달만 옮긴다. */
  readOnly?: boolean;
  /** 날짜 칸을 막고 값을 바꾸지 않는다. */
  disabled?: boolean;
}

// 서기력만 쓴다. 전체 달력 체계를 import하는 createCalendar보다 작다(ADR 0045).
const createCalendar = (): GregorianCalendar => new GregorianCalendar();

/** DatePicker Popover 안의 달력. 날짜 화면에서 제목의 연도·월을 누르면 연도·월 화면으로 바꾼다. */
export function Calendar({
  value,
  onValueChange,
  onPickerValueChange = onValueChange,
  min,
  max,
  isDateUnavailable,
  referenceDate,
  autoFocus = false,
  readOnly = false,
  disabled = false,
}: CalendarProps): ReactElement {
  const { locale } = useLocale();
  const selected = useMemo(() => parseIsoDate(value), [value]);
  const minValue = useMemo(() => parseIsoDate(min), [min]);
  const maxValue = useMemo(() => parseIsoDate(max), [max]);
  const reference = useMemo(() => parseIsoDate(referenceDate), [referenceDate]);
  const unavailable = useMemo(
    () => toUnavailableMatcher(isDateUnavailable, locale),
    [isDateUnavailable, locale],
  );

  const calendarProps: AriaCalendarProps<DateValue> = {
    value: selected,
    onChange: (date) => onValueChange(toIsoDate(toCalendarDate(date))),
    minValue,
    maxValue,
    isDateUnavailable: unavailable,
    // 값이 있으면 그 날에 포커스해야 하므로 기준일은 빈 값일 때만 넘긴다.
    defaultFocusedValue: selected ? undefined : reference,
    autoFocus,
    isReadOnly: readOnly,
    isDisabled: disabled,
  };
  const state = useCalendarState({ ...calendarProps, locale, createCalendar });
  // 연도·월 화면 안 포커스 칸은 달력 포커스 날과 따로 둔다.
  const [view, setView] = useState<"day" | "month" | "year">("day");
  const [pickerKey, setPickerKey] = useState(0);
  // 열린 채 칸에 친 값이 바뀌면 그 달을 보인다. React Aria는 값이 바뀌어도 포커스 날을 옮기지 않는다.
  // 연도·월 화면이 바꾼 값은 화면을 그대로 둔다.
  const [shownValue, setShownValue] = useState(value);
  const [pickedValue, setPickedValue] = useState<string | null>(null);
  if (value !== shownValue) {
    setShownValue(value);
    setPickedValue(null);
    if (value !== pickedValue) {
      setView("day");
      if (selected) state.setFocusedDate(selected);
    }
  }
  const {
    calendarProps: rootProps,
    prevButtonProps,
    nextButtonProps,
  } = useCalendar(calendarProps, state);

  const yearMin = minValue?.year ?? minYear;
  const yearMax = maxValue?.year ?? maxYear;
  const monthMin = monthKey(minValue ?? { year: minYear, month: 1 });
  const monthMax = monthKey(maxValue ?? { year: maxYear, month: 12 });

  const openYearView = (year: number): void => {
    setPickerKey(clampKey(year, yearMin, yearMax));
    setView("year");
  };
  const openMonthView = (shown: YearMonth): void => {
    setPickerKey(clampKey(monthKey(shown), monthMin, monthMax));
    setView("month");
  };
  const showDays = (): void => {
    state.setFocused(true);
    setView("day");
  };
  /** 값이 있으면 해·달만 바꿔 반영하고 그 날을 돌려준다. 막힌 날이면 값은 그대로 둔다. */
  const pickValue = (fields: Partial<YearMonth>): CalendarDate | null => {
    if (!selected || readOnly || disabled) return null;
    const next = shiftYearMonth(selected, fields, {
      min: minValue,
      max: maxValue,
      isUnavailable: calendarProps.isDateUnavailable,
    });
    if (!next) return null;
    state.setFocusedDate(next);
    const iso = toIsoDate(next);
    if (iso !== value) {
      setPickedValue(iso);
      onPickerValueChange(iso);
    }

    return next;
  };
  const showYear = (year: number): void => {
    openMonthView(pickValue({ year }) ?? { year, month: state.focusedDate.month });
  };
  const showMonth = (key: number): void => {
    if (!pickValue(fromMonthKey(key))) {
      state.setFocusedDate(state.focusedDate.set(fromMonthKey(key)));
    }
    showDays();
  };
  // 연도·월 화면의 Esc는 날짜 화면으로 돌아간다. Popover까지 올라가 달력이 닫히지 않게 막는다.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (view === "day" || event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    showDays();
  };

  return (
    <div {...mergeProps(rootProps, { onKeyDown })} className={calendarClass}>
      {view === "year" ? (
        <CalendarYearView
          focusedYear={pickerKey}
          onFocusedYearChange={setPickerKey}
          selectedYear={selected?.year ?? null}
          minYear={yearMin}
          maxYear={yearMax}
          onSelect={showYear}
        />
      ) : view === "month" ? (
        <CalendarMonthView
          focusedKey={pickerKey}
          onFocusedKeyChange={setPickerKey}
          selectedKey={selected ? monthKey(selected) : null}
          minKey={monthMin}
          maxKey={monthMax}
          timeZone={state.timeZone}
          onSelect={showMonth}
          onYearPress={() => openYearView(fromMonthKey(pickerKey).year)}
        />
      ) : (
        <>
          <div className={calendarHeaderClass}>
            <CalendarNavButton {...prevButtonProps}>
              <ChevronLeftIcon />
            </CalendarNavButton>
            <CalendarTitle
              state={state}
              onYearPress={() => openYearView(state.focusedDate.year)}
              onMonthPress={() => openMonthView(state.focusedDate)}
            />
            <CalendarNavButton {...nextButtonProps}>
              <ChevronRightIcon />
            </CalendarNavButton>
          </div>
          <CalendarGrid state={state} />
        </>
      )}
    </div>
  );
}
