import type { MaskitoElement, MaskitoOptions } from "@maskito/core";

/** 숫자 모드 포맷 옵션. `NumberFormatInput`과 `formatNumber`가 같은 옵션으로 같은 글자를 만든다. */
export interface NumericFormatOptions {
  /** 숫자 앞에 붙는 글자(예: `"₩"`). 값이 있을 때만 보인다. */
  prefix?: string;
  /** 숫자 뒤에 붙는 글자(예: `"원"`, `"%"`). 값이 있을 때만 보인다. */
  suffix?: string;
  /** 소수 최대 자릿수. `0`이면 소수점을 받지 않는다. 기본값은 제한 없음. */
  decimalPlaces?: number;
  /**
   * `decimalPlaces`만큼 소수 자리를 늘 채운다(`1` → `1.00`). 입력 칸은 치는 중에도 채우고,
   * 채운 소수 자리에 치면 그 자리를 덮어쓴다. 기본값 `false`.
   */
  fixedDecimalPlaces?: boolean;
  /** 음수(`-`)를 받는다. 기본값 `false`. */
  allowNegative?: boolean;
  /** 정수를 몇 자리씩 묶을지(`3` → `1,234,567`, `4` → `123,4567`). 기본값은 묶지 않음. 양의 정수가 아니면 묶지 않는다. */
  groupStyle?: number;
  /** 묶음 구분자. `groupStyle`을 줄 때만 보인다. 기본값은 `locale`의 구분자, `locale`이 없으면 `","`. */
  groupSeparator?: string;
  /** 소수점 글자. 기본값은 `locale`의 소수점, `locale`이 없으면 `"."`. */
  decimalSeparator?: string;
  /** 구분자 기본값을 가져올 BCP 47 locale(예: `"de-DE"`). 소수점은 늘 적용되고, 묶으려면 `groupStyle`도 준다. */
  locale?: string;
}

/** 숫자 모드 입력 칸이 받는 값의 범위. 표시만 하는 `formatNumber`에는 없다. */
export interface NumericRangeOptions {
  /**
   * 받는 가장 작은 값. 입력 중에는 음수만 바로 맞추고, 양수는 칸을 벗어날 때 맞춘다.
   * `allowNegative`가 아니면 `0`보다 작게 주어도 `0`이다.
   */
  min?: number;
  /** 받는 가장 큰 값. 양수가 넘으면 입력 중에 바로, 음수가 넘으면 칸을 벗어날 때 이 값으로 맞춘다. */
  max?: number;
}

/** 패턴 모드 포맷 옵션 */
export interface MaskFormatOptions {
  /**
   * 숫자를 채울 틀. `#` 자리에 숫자가 들어간다(예: `"###-####-####"`). 틀의 고정 글자에 숫자를 쓰지 않는다.
   * 배열이면 입력한 자릿수에 맞는 가장 짧은 틀을 고른다.
   */
  mask: string | readonly string[];
}

/** 패턴 모드에서 숫자 모드 옵션을 막는다. */
export type WithoutNumericOptions = { [K in keyof NumericFormatOptions]?: undefined };

/** `formatNumber` 옵션. `mask`가 있으면 패턴 모드, 없으면 숫자 모드다. */
export type NumberFormatOptions =
  | (NumericFormatOptions & { mask?: undefined })
  | (MaskFormatOptions & WithoutNumericOptions);

/** 입력 칸 한 모드의 포맷 규칙. 숫자 모드와 패턴 모드가 같은 모양으로 만든다. */
export interface NumberFormatter {
  /** Maskito 설정. 숫자 모드의 preprocessor는 상태를 가져 입력 칸마다 새로 만들어야 한다. */
  readonly maskOptions: MaskitoOptions;
  /** 커서를 숫자 범위로 옮긴다. 커서를 제한하지 않는 칸에는 없다. */
  readonly limitCaret?: ((element: MaskitoElement) => void) | undefined;
  /** `digits` 형태의 문자열(소수점 `.`)을 화면 글자로 바꾼다. */
  readonly format: (digits: string) => string;
  /** 화면 글자를 `digits`로 바꾼다. */
  readonly parse: (text: string) => string;
  /** `digits`를 콜백의 `value`로 바꾼다. 숫자가 없으면(`-`, `.`) `null`이다. */
  readonly toValue: (digits: string) => number | null;
  /** `digits`를 폼에 제출할 글자로 바꾼다. 숫자가 아니면 빈 글자다. */
  readonly toFormValue: (digits: string) => string;
  /** 바깥에서 받은 값을 `digits`로 바꾼다. */
  readonly fromValue: (value: number | string) => string;
  /** 이 글자 중에 입력 칸이 받을 수 있는 글자가 하나라도 있는지 */
  readonly accepts: (text: string) => boolean;
}
