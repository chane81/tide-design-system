import type { NumberFormatBaseProps } from "react-number-format";

import type { InputProps } from "../Input/Input";

/** 숫자를 몇 자리씩 묶는지. `thousand` 1,234,567 · `wan` 123,4567(만 단위) · `none` 묶지 않음. */
export type NumberGroupStyle = "thousand" | "wan" | "none";

/** 숫자 모드 포맷 옵션. `NumberFormatInput`과 `formatNumber`가 같은 옵션으로 같은 글자를 만든다. */
export interface NumericFormatOptions {
  /** 숫자 앞에 붙는 글자(예: `"₩"`). 값이 있을 때만 보인다. */
  prefix?: string;
  /** 숫자 뒤에 붙는 글자(예: `"원"`, `"%"`). 값이 있을 때만 보인다. */
  suffix?: string;
  /** 소수 최대 자릿수. `0`이면 소수점을 받지 않는다. 기본값은 제한 없음. */
  decimalPlaces?: number;
  /** `decimalPlaces`만큼 소수 자리를 늘 채운다(`1` → `1.00`). 입력 칸은 blur 때 채운다. 기본값 `false`. */
  fixedDecimalPlaces?: boolean;
  /** 음수(`-`)를 받는다. 기본값 `false`. */
  allowNegative?: boolean;
  /** 자릿수 묶음 방식. 기본값 `thousand`. */
  groupStyle?: NumberGroupStyle;
  /** 묶음 구분자. 기본값은 `locale`의 구분자, `locale`이 없으면 `","`. */
  groupSeparator?: string;
  /** 소수점 글자. 기본값은 `locale`의 소수점, `locale`이 없으면 `"."`. */
  decimalSeparator?: string;
  /** 구분자 기본값을 가져올 BCP 47 locale(예: `"de-DE"`). 묶음 방식은 바꾸지 않는다. */
  locale?: string;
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

/** 모드별 내부 Component가 받는 props. 포맷 함수는 각 모드가 정한다. */
export type ModeInputProps = Omit<
  NumberFormatBaseProps<InputProps>,
  "format" | "removeFormatting" | "getCaretBoundary" | "isValidInputCharacter" | "isCharacterSame"
>;
