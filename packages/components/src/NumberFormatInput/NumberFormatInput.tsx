"use client";
import { useMaskito } from "@maskito/react";
import { useLayoutEffect, useMemo, useRef, type ComponentProps, type ReactElement } from "react";
import { mergeRefs } from "react-aria";

import type { InputSize } from "../_internal/constants/inputClass";
import { useFieldControl } from "../_internal/hooks/useFieldControl";
import { Input } from "../Input/Input";
import { useEmptyValueValidity } from "./hooks/useEmptyValueValidity";
import { useFormReset } from "./hooks/useFormReset";
import { useNumberText } from "./hooks/useNumberText";
import { createInputGuard } from "./libs/inputGuard";
import { createMaskFormatter } from "./libs/maskFormatter";
import { createNumericFormatter } from "./libs/numericFormatter";
import type {
  MaskFormatOptions,
  NumericFormatOptions,
  NumericRangeOptions,
  WithoutNumericOptions,
} from "./types";

export interface NumberFormatInputOwnProps extends NumericFormatOptions, NumericRangeOptions {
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
  /**
   * 폼 필드 이름. 화면 글자가 아니라 포맷을 뺀 값이 제출된다(숫자 모드 `"-1234.5"`, 패턴 모드 `"01012345678"`).
   * 숫자가 없으면 빈 글자다. 폼을 reset하면 처음 값으로 돌아간다.
   */
  name?: string;
}

type NumberFormatInputModeProps =
  | { mask?: undefined; value?: number | null; defaultValue?: number | null }
  | (Required<Pick<MaskFormatOptions, "mask">> &
      WithoutNumericOptions & { [K in keyof NumericRangeOptions]?: undefined });

export type NumberFormatInputProps = NumberFormatInputModeProps &
  NumberFormatInputOwnProps &
  Omit<
    ComponentProps<"input">,
    keyof NumberFormatInputOwnProps | "type" | "pattern" | "children" | "dangerouslySetInnerHTML"
  >;

/**
 * 칠 때 바로 포맷하는 숫자 입력. 자릿수 묶음·prefix·suffix·소수 자릿수(숫자 모드)와
 * `mask` 틀(패턴 모드)을 다룬다. `<input type="text">`이고 Field 안에서 label·설명·오류가 연결된다.
 * Tide props: `mask`, `value`, `defaultValue`, `onValueChange`, `size`, `invalid`, `name`, `prefix`, `suffix`, `decimalPlaces`, `fixedDecimalPlaces`, `allowNegative`, `min`, `max`, `groupStyle`, `groupSeparator`, `decimalSeparator`, `locale` ({@link NumberFormatInputOwnProps}). 나머지는 `<input>` 속성.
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
  min,
  max,
  groupStyle,
  groupSeparator,
  decimalSeparator,
  locale,
  name,
  inputMode,
  ref,
  onInput,
  onChange,
  ...props
}: NumberFormatInputProps): ReactElement {
  const numericOptions: NumericFormatOptions & NumericRangeOptions = {
    prefix,
    suffix,
    decimalPlaces,
    fixedDecimalPlaces,
    allowNegative,
    min,
    max,
    groupStyle,
    groupSeparator,
    decimalSeparator,
    locale,
  };
  // 렌더마다 새로 만든 mask 배열이나 옵션이어도 Maskito를 다시 붙이지 않도록 내용으로 비교한다.
  const formatterKey = JSON.stringify(mask === undefined ? numericOptions : { mask });
  const formatter = useMemo(() => {
    const options = JSON.parse(formatterKey) as NumericFormatOptions &
      NumericRangeOptions &
      MaskFormatOptions;

    return options.mask === undefined
      ? createNumericFormatter(options)
      : createMaskFormatter(options.mask);
  }, [formatterKey]);

  const text = useNumberText({ formatter, formatterKey, value, defaultValue, onValueChange });
  const { committedText, isDraft, onCompositionChange } = text;
  const maskitoOptions = useMemo(
    () => ({
      ...formatter.maskOptions,
      plugins: [
        createInputGuard({
          accepts: formatter.accepts,
          getCommittedText: () => committedText.current,
          onCompositionChange,
        }),
        ...(formatter.maskOptions.plugins ?? []),
      ],
    }),
    [formatter, committedText, onCompositionChange],
  );
  const maskitoRef = useMaskito({ options: maskitoOptions });
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(
    () => mergeRefs<HTMLInputElement>(ref, maskitoRef, inputRef),
    [ref, maskitoRef],
  );
  useFormReset(inputRef, props.form, text.reset);
  const { disabled, required } = useFieldControl({
    disabled: props.disabled,
    required: props.required,
  });
  useEmptyValueValidity(inputRef, Boolean(required) && text.text !== "" && text.formValue === "");
  // WebKit은 코드로 값을 바꿔 커서가 끝으로 가도 selectionchange를 보내지 않는다.
  useLayoutEffect(() => {
    const element = inputRef.current;
    if (!isDraft && element?.matches(":focus")) formatter.limitCaret?.(element);
  }, [formatter, isDraft, text.text]);

  return (
    <>
      <Input
        {...props}
        ref={mergedRef}
        type="text"
        inputMode={
          inputMode ??
          (mask !== undefined || decimalPlaces === 0
            ? "numeric"
            : allowNegative
              ? undefined
              : "decimal")
        }
        value={text.text}
        // Maskito는 값을 바꾼 뒤 input 이벤트로 알린다. onChange만 받으면 React가 읽기 전용 경고를 낸다.
        onInput={(event) => {
          text.onInput(event);
          onInput?.(event);
        }}
        onChange={onChange ?? noop}
      />
      {/* 화면 글자 칸은 name 없이 required 검사만 맡는다. hidden은 검사 대상이 아니다. */}
      {name !== undefined && (
        <input
          type="hidden"
          name={name}
          value={text.formValue}
          form={props.form}
          disabled={disabled}
        />
      )}
    </>
  );
}

function noop(): void {}
