import { parseDate, type CalendarDate } from "@internationalized/date";

const warnedValues = new Set<string>();

/**
 * ISO `YYYY-MM-DD` 문자열을 `CalendarDate`로 바꾼다. 빈 값은 `null`이다.
 * 형식이 틀리거나 없는 날짜면 `null`을 돌려주고 개발 모드에서 값마다 한 번 경고한다(ADR 0045).
 */
export function parseIsoDate(value: string | null | undefined): CalendarDate | null {
  if (value == null || value === "") return null;

  try {
    return parseDate(value);
  } catch {
    warnInvalid(value);

    return null;
  }
}

/** `CalendarDate`를 ISO `YYYY-MM-DD` 문자열로 바꾼다. */
export function toIsoDate(date: CalendarDate): string {
  return date.toString();
}

function warnInvalid(value: string): void {
  // 번들러(Vite·Next)가 이 식을 값으로 바꿔 배포 빌드에서 경고 코드가 빠진다.
  if (process.env.NODE_ENV === "production") return;
  if (warnedValues.has(value)) return;

  warnedValues.add(value);
  console.warn(
    `[Tide] 날짜 "${value}"를 읽지 못해 빈 값으로 둡니다. "YYYY-MM-DD" 형식의 있는 날짜를 넘기세요.`,
  );
}
