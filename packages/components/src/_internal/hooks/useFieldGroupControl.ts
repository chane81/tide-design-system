"use client";

import { use, useLayoutEffect, useRef } from "react";

import { FieldContext } from "./useFieldControl";

/** group 입력이 받은 props 중 Field 연결과 겹치는 것 */
export interface FieldGroupControlInput {
  readonly id?: string | undefined;
  readonly "aria-labelledby"?: string | undefined;
  readonly "aria-describedby"?: string | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly required?: boolean | undefined;
}

/** group 요소에 붙일 연결 값. 상태는 boolean으로 넘겨 입력이 `data-*`나 안쪽 요소 속성으로 옮긴다. */
export interface FieldGroupControlProps {
  readonly id: string | undefined;
  readonly "aria-labelledby": string | undefined;
  readonly "aria-describedby": string | undefined;
  readonly invalid: boolean;
  readonly disabled: boolean;
  readonly required: boolean;
}

/**
 * `<label for>`로 이름을 받을 수 없는 group 입력(세그먼트를 담은 `div`)의 Field 연결.
 * Field에 group 입력임을 알려 label을 `aria-labelledby`로 쓴다. 직접 준 값이 Field 값을 이긴다.
 * `onLabelClick`은 Field label을 눌렀을 때 부른다(`<label for>`처럼 첫 칸에 포커스할 때 쓴다).
 */
export function useFieldGroupControl(
  props: FieldGroupControlInput,
  onLabelClick?: () => void,
): FieldGroupControlProps {
  const field = use(FieldContext);
  const register = field?.registerGroupInput;
  const labelClickRef = useRef(onLabelClick);
  useLayoutEffect(() => {
    labelClickRef.current = onLabelClick;
  });

  // 서버 HTML·hydration 첫 렌더는 <label for>로 같게 두고, 칠하기 전에 label을 바꾼다.
  useLayoutEffect(() => register?.(() => labelClickRef.current?.()), [register]);

  return {
    id: props.id ?? field?.controlId,
    "aria-labelledby": props["aria-labelledby"] ?? field?.labelId,
    "aria-describedby":
      [field?.describedBy, props["aria-describedby"]].filter(Boolean).join(" ") || undefined,
    invalid: props.invalid ?? field?.invalid ?? false,
    disabled: props.disabled ?? field?.disabled ?? false,
    required: props.required ?? field?.required ?? false,
  };
}
