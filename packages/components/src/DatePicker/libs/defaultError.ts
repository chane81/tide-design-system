import type { CalendarDate } from "@internationalized/date";

import { defaultErrorStrings, type DefaultErrorStrings } from "../constants/defaultError";
import { formatDate, type DateFormatPart } from "./dateFormat";

export interface DefaultErrorInput {
  /** `useDatePickerState`의 `displayValidation` */
  readonly validation: {
    readonly isInvalid: boolean;
    readonly validationDetails: Pick<
      ValidityState,
      "rangeUnderflow" | "rangeOverflow" | "badInput"
    >;
  };
  readonly min: CalendarDate | null;
  readonly max: CalendarDate | null;
  readonly parts: readonly DateFormatPart[];
  readonly locale: string;
}

const stringsFor = (locale: string): DefaultErrorStrings => {
  const { language } = new Intl.Locale(locale);

  return language === "ko" ? defaultErrorStrings.ko : defaultErrorStrings.en;
};

/**
 * 보이는 검증 결과에서 min·max 밖, 막힌 날 문구를 만든다. 문구 언어는 `locale`, 날짜는 `format`을 따른다.
 * 빈 값(`valueMissing`) 등 그 밖의 오류는 문구를 만들지 않는다(`undefined`).
 */
export function getDefaultError({
  validation,
  min,
  max,
  parts,
  locale,
}: DefaultErrorInput): string | undefined {
  if (!validation.isInvalid) return undefined;

  const details = validation.validationDetails;
  const strings = stringsFor(locale);
  const messages: string[] = [];
  if (details.rangeUnderflow && min) messages.push(strings.rangeUnderflow(formatDate(min, parts)));
  if (details.rangeOverflow && max) messages.push(strings.rangeOverflow(formatDate(max, parts)));
  // react-stately는 막힌 날을 badInput으로 알린다.
  if (details.badInput) messages.push(strings.unavailableDate);

  return messages.length > 0 ? messages.join(" ") : undefined;
}
