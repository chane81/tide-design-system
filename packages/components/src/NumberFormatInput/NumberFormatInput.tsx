"use client";
import { useRef, type ComponentProps, type ReactElement } from "react";
import type { NumberFormatValues, SourceInfo } from "react-number-format";

import type { InputSize } from "../_internal/constants/inputClass";
import { Input } from "../Input/Input";
import { MaskModeInput } from "./components/MaskModeInput";
import { NumericModeInput } from "./components/NumericModeInput";
import { useNumberCompositionGuard } from "./hooks/useNumberCompositionGuard";
import { maskDigits } from "./libs/maskFormat";
import { toNumericString } from "./libs/numericFormat";
import type { MaskFormatOptions, NumericFormatOptions, WithoutNumericOptions } from "./types";

export interface NumberFormatInputOwnProps extends NumericFormatOptions {
  /** 패턴 모드 틀. `#` 자리에 숫자가 들어간다(`"###-####-####"`). 주면 숫자 모드 옵션은 받지 않는다. */
  mask?: MaskFormatOptions["mask"];
  /**
   * 값(제어). 빈 칸은 `null`. 패턴 모드는 앞자리 0을 지키도록 숫자 문자열(`"01012345678"`)도 받는다.
   */
  value?: number | string | null;
  /** 처음 값(비제어). `value`와 같은 형태다. */
  defaultValue?: number | string | null;
  /**
   * 사용자가 값을 바꾸면 객체 하나로 부른다. `value`는 숫자(빈 칸 `null`), `formattedValue`는 화면 글자,
   * `digits`는 숫자만 남긴 문자열이다. 앞자리 0·큰 자릿수(전화·카드번호)는 `digits`를 쓴다.
   */
  onValueChange?: (values: {
    value: number | null;
    formattedValue: string;
    digits: string;
  }) => void;
  /** 높이 `sm` 32px, `md` 40px, `lg` 48px. 같은 size의 Input과 같다. 기본값은 `md`다. */
  size?: InputSize;
  /** 오류 상태. `aria-invalid="true"`와 `data-invalid`가 붙는다. Field 값보다 여기 준 값이 이긴다. */
  invalid?: boolean;
}

type NumberFormatInputModeProps =
  | { mask?: undefined; value?: number | null; defaultValue?: number | null }
  | (Required<Pick<MaskFormatOptions, "mask">> & WithoutNumericOptions);

export type NumberFormatInputProps = NumberFormatInputModeProps &
  NumberFormatInputOwnProps &
  Omit<
    ComponentProps<"input">,
    keyof NumberFormatInputOwnProps | "type" | "pattern" | "children" | "dangerouslySetInnerHTML"
  >;

interface EmittedValue {
  value: number | null;
  digits: string;
}

/**
 * 칠 때 바로 포맷하는 숫자 입력. 천 단위 구분자·prefix·suffix·소수 자릿수(숫자 모드)와
 * `mask` 틀(패턴 모드)을 다룬다. `<input type="text">`이고 Field 안에서 label·설명·오류가 연결된다.
 * Tide props: `mask`, `value`, `defaultValue`, `onValueChange`, `size`, `invalid`, `prefix`, `suffix`, `decimalPlaces`, `fixedDecimalPlaces`, `allowNegative`, `groupStyle`, `groupSeparator`, `decimalSeparator`, `locale` ({@link NumberFormatInputOwnProps}). 나머지는 `<input>` 속성.
 */
export function NumberFormatInput({
  mask,
  value,
  defaultValue,
  onValueChange,
  prefix,
  suffix,
  decimalPlaces,
  fixedDecimalPlaces,
  allowNegative,
  groupStyle,
  groupSeparator,
  decimalSeparator,
  locale,
  inputMode,
  ref,
  onCompositionStart,
  onInput,
  ...props
}: NumberFormatInputProps): ReactElement {
  const compositionGuard = useNumberCompositionGuard({ onCompositionStart, onInput });
  const lastEmitted = useRef<EmittedValue | null>(null);

  const toDigits = (input: number | string): string => {
    if (typeof input === "number") {
      return mask === undefined ? toNumericString(input, decimalPlaces) : String(input);
    }

    return mask === undefined ? input : maskDigits(input);
  };

  // 사용자가 친 값을 그대로 되돌려 받으면 앞서 넘긴 digits를 쓴다. `-`·`1.`·앞자리 0 같은 중간 글자가 지워지지 않는다.
  // 라이브러리는 null을 비제어로 읽어 칸을 비우지 않으므로 제어 null은 빈 문자열로 넘긴다.
  const libraryValue =
    value === undefined
      ? undefined
      : lastEmitted.current && Object.is(value, lastEmitted.current.value)
        ? lastEmitted.current.digits
        : value === null
          ? ""
          : toDigits(value);

  const handleValueChange = (values: NumberFormatValues, { source }: SourceInfo): void => {
    // 바깥 value가 바뀌어 다시 포맷한 경우(source "prop")는 사용자 변경이 아니다.
    if ((source as string) !== "event") return;
    const next =
      mask === undefined
        ? (values.floatValue ?? null)
        : values.value === ""
          ? null
          : Number(values.value);
    lastEmitted.current = { value: next, digits: values.value };
    onValueChange?.({
      value: next,
      formattedValue: values.formattedValue,
      digits: values.value,
    });
  };

  const shared = {
    ...props,
    ...compositionGuard,
    type: "text" as const,
    inputMode:
      inputMode ??
      (mask !== undefined || decimalPlaces === 0
        ? ("numeric" as const)
        : allowNegative
          ? undefined
          : ("decimal" as const)),
    customInput: Input,
    getInputRef: ref,
    value: libraryValue,
    defaultValue:
      defaultValue === undefined || defaultValue === null ? defaultValue : toDigits(defaultValue),
    valueIsNumericString: true,
    onValueChange: handleValueChange,
  };

  if (mask !== undefined) return <MaskModeInput {...shared} mask={mask} />;

  return (
    <NumericModeInput
      {...shared}
      options={{
        prefix,
        suffix,
        decimalPlaces,
        fixedDecimalPlaces,
        allowNegative,
        groupStyle,
        groupSeparator,
        decimalSeparator,
        locale,
      }}
    />
  );
}
