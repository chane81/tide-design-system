import type { CalendarDate } from "@internationalized/date";

import { defaultDateFormat } from "../constants/dateFormat";
import { warnOnce } from "./warnOnce";

export type DateFieldType = "year" | "month" | "day";

/** 표시 형식 조각. 날짜 칸이거나 칸 사이 구분자다. */
export type DateFormatPart = { type: DateFieldType } | { type: "literal"; text: string };

// 대소문자를 구분한다. 월은 MM이고 mm(분)은 받지 않는다(ADR 0045).
const tokens: readonly [string, DateFieldType][] = [
  ["yyyy", "year"],
  ["MM", "month"],
  ["dd", "day"],
];

/** `yyyy`·`MM`·`dd`를 하나씩 담은 형식을 조각으로 나눈다. 토큰이 빠졌거나 겹치거나 모르는 글자 토큰이면 `null`이다. */
export function parseDateFormat(format: string): DateFormatPart[] | null {
  const parts: DateFormatPart[] = [];
  const seen = new Set<DateFieldType>();
  let index = 0;

  while (index < format.length) {
    const token = tokens.find(([text]) => format.startsWith(text, index));
    if (token) {
      const [text, type] = token;
      if (seen.has(type)) return null;
      seen.add(type);
      parts.push({ type });
      index += text.length;
      continue;
    }
    const char = format.charAt(index);
    if (/\p{L}/u.test(char)) return null;
    const last = parts.at(-1);
    if (last?.type === "literal") last.text += char;
    else parts.push({ type: "literal", text: char });
    index += 1;
  }

  return seen.size === tokens.length ? parts : null;
}

/** `parseDateFormat`과 같지만 읽지 못하면 개발 모드에서 경고하고 기본 형식(`yyyy-MM-dd`)을 쓴다. */
export function resolveDateFormat(format: string): DateFormatPart[] {
  const parts = parseDateFormat(format);
  if (parts) return parts;

  warnOnce(
    `format:${format}`,
    `[Tide] DatePicker format "${format}"을 읽지 못해 "${defaultDateFormat}"을 씁니다. yyyy·MM·dd를 하나씩 쓰고(대소문자 구분) 사이에는 구분자만 넣으세요.`,
  );

  return parseDateFormat(defaultDateFormat) ?? [];
}

/** 날짜를 `format` 조각 순서대로 적는다. 연은 네 자리, 월·일은 두 자리로 채운다(칸 표시와 같다). */
export function formatDate(date: CalendarDate, parts: readonly DateFormatPart[]): string {
  const fields = {
    year: String(date.year).padStart(4, "0"),
    month: String(date.month).padStart(2, "0"),
    day: String(date.day).padStart(2, "0"),
  };

  return parts.map((part) => (part.type === "literal" ? part.text : fields[part.type])).join("");
}
