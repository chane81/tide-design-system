import { getDayOfWeek, isWeekend, toCalendarDate, type DateValue } from "@internationalized/date";

import type { DatePickerOwnProps } from "../DatePicker";
import { toIsoDate } from "./isoDate";

/** `isDateUnavailable` prop을 React Aria가 받는 판정 함수로 바꾼다. 주말은 `locale`을 따른다. */
export function toUnavailableMatcher(
  isDateUnavailable: DatePickerOwnProps["isDateUnavailable"],
  locale: string,
): ((date: DateValue) => boolean) | undefined {
  if (isDateUnavailable === undefined) return undefined;
  if (isDateUnavailable === "weekend") return (date) => isWeekend(date, locale);

  return (date) =>
    isDateUnavailable({
      date: toIsoDate(toCalendarDate(date)),
      isWeekend: isWeekend(date, locale),
      // 주 시작을 일요일로 고정해야 locale과 무관하게 0이 일요일이다.
      dayOfWeek: getDayOfWeek(date, locale, "sun"),
    });
}
