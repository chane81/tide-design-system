"use client";

import type { ComponentProps, ReactElement } from "react";
import { I18nProvider } from "react-aria";

import type { InputSize } from "../_internal/constants/inputClass";
import { DatePickerGroup } from "./components/DatePickerGroup";

/** `isDateUnavailable` 함수가 받는 날 정보. 날짜 문자열을 `Date`로 바꾸지 않고 요일을 볼 수 있다. */
export interface DateUnavailableInfo {
  /** 판정할 날. ISO `"YYYY-MM-DD"`. */
  date: string;
  /** DatePicker `locale` 기준 주말인지 */
  isWeekend: boolean;
  /** 요일. `locale`과 무관하게 0 일요일 … 6 토요일(`Date.getDay()`와 같다). */
  dayOfWeek: number;
}

export interface DatePickerOwnProps {
  /** 고른 날(제어). ISO `"YYYY-MM-DD"`. `null`이면 빈 값이다. 주면 `onValueChange`로 바꾼다. */
  value?: string | null;
  /** 처음 날(비제어). ISO `"YYYY-MM-DD"`. 폼을 reset하면 이 값으로 돌아간다. */
  defaultValue?: string;
  /** 연·월·일이 모두 차거나 달력에서 고르면 ISO 문자열로, 모두 지우면 `null`로 부른다. */
  onValueChange?: (value: string | null) => void;
  /** 달력이 열리거나 닫힐 때 새 상태로 부른다. */
  onOpenChange?: (open: boolean) => void;
  /** 폼 제출 이름. 숨은 input에 붙어 `format`과 무관하게 ISO `"YYYY-MM-DD"`로 제출된다. */
  name?: string;
  /** 숨은 input이 속할 `<form>`의 id. 폼 밖에 둘 때 쓴다. */
  form?: string;
  /** 높이 `sm` 32px, `md` 40px, `lg` 48px. 같은 size의 Input·Select와 같다. 기본값은 `md`다. */
  size?: InputSize;
  /** 오류 상태. 입력 칸에 `data-invalid`, 각 칸에 `aria-invalid`가 붙는다. Field 값보다 여기 준 값이 이긴다. */
  invalid?: boolean;
  /** 입력을 막고 달력을 열지 않는다. 폼에 제출되지 않는다. Field 값보다 여기 준 값이 이긴다. */
  disabled?: boolean;
  /** 값을 바꿀 수 없다. 칸에 포커스는 가고 폼에 제출된다. 달력은 열지 않는다. */
  readOnly?: boolean;
  /** 필수. 비운 채 제출하면 막고 첫 칸으로 포커스를 옮긴다(브라우저 말풍선 없음, 메시지는 Field `error`). */
  required?: boolean;
  /** 고를 수 있는 첫날(ISO). 밖의 날은 달력에서 막히고 입력하면 오류 상태가 된다(Field 안이면 기본 오류 문구). */
  min?: string;
  /** 고를 수 있는 마지막 날(ISO). */
  max?: string;
  /** 고를 수 없는 날(포커스는 간다). 입력하면 오류 상태(Field 안이면 기본 오류 문구). `"weekend"`는 `locale`의 주말을 막는다. 함수는 {@link DateUnavailableInfo} 객체 하나를 받는다. */
  isDateUnavailable?: "weekend" | ((info: DateUnavailableInfo) => boolean);
  /** 달력 제목·요일·주 시작과 스크린리더 문구의 언어. 기본값 `"ko-KR"`. 입력 칸 순서는 `format`이 정한다. */
  locale?: string;
  /** 표시 형식. 토큰 `yyyy`·`MM`·`dd`(대소문자 구분)와 구분자. 기본값 `"yyyy-MM-dd"`. 값과 제출 형식은 바꾸지 않는다. */
  format?: string;
}

export interface DatePickerProps
  extends
    DatePickerOwnProps,
    Omit<ComponentProps<"div">, keyof DatePickerOwnProps | "onChange" | "children"> {}

/**
 * 날짜 하나를 고르는 입력. 연·월·일 칸에 치거나, 칸에 포커스하면 함께 열리는 Popover 달력에서 고른다.
 * 값은 ISO `"YYYY-MM-DD"` 문자열이다. Field 안에 두면 label·설명·오류가 연결된다(`group` 불필요).
 * Tide props: `value`, `defaultValue`, `onValueChange`, `onOpenChange`, `name`, `form`, `size`, `invalid`, `disabled`, `readOnly`, `required`, `min`, `max`, `isDateUnavailable`, `locale`, `format` ({@link DatePickerOwnProps}). 나머지는 루트 group `<div>` 속성.
 */
export function DatePicker({ locale = "ko-KR", ...props }: DatePickerProps): ReactElement {
  // 안에서 감싸므로 앱 바깥의 I18nProvider는 닿지 않는다(ADR 0045).
  return (
    <I18nProvider locale={locale}>
      <DatePickerGroup {...props} />
    </I18nProvider>
  );
}
