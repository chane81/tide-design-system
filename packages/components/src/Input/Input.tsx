"use client";
import type { ComponentProps, HTMLInputTypeAttribute, ReactElement } from "react";

import { cn } from "../_internal/libs/cn";
import { useFieldControl } from "../_internal/hooks/useFieldControl";
import { inputBaseClass, inputSizeClass, type InputSize } from "../_internal/constants/inputClass";

// HTMLInputTypeAttribute 끝의 `string & {}`가 남으면 "number"도 통과해 이름 있는 type만 남긴다.
type NamedInputType<T = HTMLInputTypeAttribute> = T extends unknown
  ? string extends T
    ? never
    : T
  : never;

export interface InputOwnProps {
  /** 네이티브 `type`. 기본값 `text`. 숫자는 `NumberFormatInput`을 쓴다(`number`는 받지 않는다). */
  type?: Exclude<NamedInputType, "number">;
  /** 높이 `sm` 32px, `md` 40px, `lg` 48px. 같은 size의 Button과 높이가 같다. 기본값은 `md`다. */
  size?: InputSize;
  /**
   * 오류 상태. `aria-invalid="true"`와 `data-invalid`가 붙고 경계가 danger 색이 된다.
   * Field 안에서는 Field의 값을 따르고, 여기에 준 값이 이긴다.
   */
  invalid?: boolean;
}

export interface InputProps
  extends InputOwnProps, Omit<ComponentProps<"input">, keyof InputOwnProps> {}

/**
 * 한 줄 텍스트를 입력하는 네이티브 `<input>`. `type`(`email`, `password`, `date` 등)을 그대로 받는다.
 * 숫자는 `NumberFormatInput`을 쓴다. Field 안에 두면 label, 설명, 오류 메시지가 자동으로 연결된다.
 * Tide props: `type`, `size`, `invalid` ({@link InputOwnProps}). 나머지는 `<input>` 속성.
 */
export function Input({
  size = "md",
  invalid,
  id,
  disabled,
  required,
  className,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps): ReactElement {
  const control = useFieldControl({
    id,
    invalid,
    disabled,
    required,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  });

  return (
    <input
      {...props}
      {...control}
      className={cn(inputSizeClass[size], inputBaseClass, className)}
    />
  );
}
