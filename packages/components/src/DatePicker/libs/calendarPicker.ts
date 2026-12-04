import type { CalendarDate } from "@internationalized/date";

import { pickerColumns } from "../constants/calendarPicker";

export interface YearMonth {
  year: number;
  month: number;
}

export interface PickerKeyRange {
  /** 지금 묶음(10년·한 해)의 첫 키. Home이 간다. */
  blockStart: number;
  /** 묶음 크기. PageUp/PageDown이 이만큼 옮기고, End는 묶음 마지막 키로 간다. */
  page: number;
  min: number;
  max: number;
}

export const decadeStart = (year: number): number => Math.floor(year / 10) * 10;

/** 월 화면 칸의 키. 연도 화면 칸의 키는 해 숫자다. 둘 다 ±1·±3이 이웃 칸이 된다. */
export const monthKey = ({ year, month }: YearMonth): number => year * 12 + month - 1;

export const fromMonthKey = (key: number): YearMonth => ({
  year: Math.floor(key / 12),
  month: (key % 12) + 1,
});

export const clampKey = (key: number, min: number, max: number): number =>
  Math.min(Math.max(key, min), max);

export interface DateLimits {
  min?: CalendarDate | null;
  max?: CalendarDate | null;
  isUnavailable?: (date: CalendarDate) => boolean;
}

/**
 * 값의 해·달만 바꾼 날. 일이 그 달을 넘으면 끝날로 줄이고 min·max 밖이면 경계로 맞춘다.
 * 맞춘 날이 막힌 날이면 `null`.
 */
export function shiftYearMonth(
  date: CalendarDate,
  fields: Partial<YearMonth>,
  { min, max, isUnavailable }: DateLimits = {},
): CalendarDate | null {
  // CalendarDate.set은 일을 그 달 끝날로 줄인다.
  let next = date.set(fields);
  if (min && next.compare(min) < 0) next = min;
  if (max && next.compare(max) > 0) next = max;

  return isUnavailable?.(next) ? null : next;
}

/** 연도·월 grid에서 키 하나가 옮길 칸. 처리하지 않는 키면 `null`. */
export function nextPickerKey(
  key: string,
  focused: number,
  range: PickerKeyRange,
  isRtl = false,
): number | null {
  const step = isRtl ? -1 : 1;
  const targets: Record<string, number> = {
    ArrowLeft: focused - step,
    ArrowRight: focused + step,
    ArrowUp: focused - pickerColumns,
    ArrowDown: focused + pickerColumns,
    PageUp: focused - range.page,
    PageDown: focused + range.page,
    Home: range.blockStart,
    End: range.blockStart + range.page - 1,
  };
  const target = targets[key];

  return target === undefined ? null : clampKey(target, range.min, range.max);
}

export type TitlePart = { type: "year" | "month" | "literal"; text: string };

/**
 * 「연 월」 제목을 연·월 버튼으로 나눌 조각으로 바꾼다. 순서는 locale을 따른다.
 * 공백이 아닌 구분 글자(`년`, `年`)는 앞 조각에 붙여 버튼 글자가 보이는 제목과 같게 한다.
 */
export function splitYearMonthTitle(parts: readonly Intl.DateTimeFormatPart[]): TitlePart[] {
  const result: TitlePart[] = [];
  for (const part of parts) {
    if (part.type === "year" || part.type === "month") {
      result.push({ type: part.type, text: part.value });
      continue;
    }
    const [, attached = "", rest = ""] = /^(\S*)([\s\S]*)$/.exec(part.value) ?? [];
    const previous = result.at(-1);
    if (attached && previous && previous.type !== "literal") previous.text += attached;
    else if (attached) result.push({ type: "literal", text: attached });
    if (rest) result.push({ type: "literal", text: rest });
  }

  return result;
}
