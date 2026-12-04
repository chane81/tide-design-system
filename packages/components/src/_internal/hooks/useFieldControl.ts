"use client";
// 서버 컴포넌트는 context를 만들 수 없어 client 모듈에 둔다. 서버 컴포넌트인 Field는 provider로 렌더만 한다.

import { createContext, use, type Context } from "react";

/** Field가 안쪽 입력 Component에 넘기는 연결 정보 */
export interface FieldContextValue {
  /** label이 가리키는 입력 요소의 id */
  readonly controlId: string;
  /** label 요소의 id. `aria-labelledby`로 이름을 붙일 때 쓴다. */
  readonly labelId: string;
  /** 설명과(오류 상태라면) 오류 메시지 id를 공백으로 이은 값. 둘 다 없으면 `undefined`다. */
  readonly describedBy: string | undefined;
  readonly invalid: boolean;
  readonly disabled: boolean;
  readonly required: boolean;
  /**
   * group 입력이 마운트될 때 부른다. 등록된 동안 Field label은 `<label for>` 대신 `id`만 가진 요소가 되고,
   * 그 label을 누르면 `onLabelClick`을 부른다. 반환값은 해제 함수다.
   */
  readonly registerGroupInput: (onLabelClick?: () => void) => () => void;
  /** 안쪽 입력이 기본 오류 문구를 올린다(`undefined`면 지운다). Field `error`가 있으면 그 문구가 이긴다. */
  readonly reportError: (message: string | undefined) => void;
}

/** Field 밖에서는 `null`이다. */
export const FieldContext: Context<FieldContextValue | null> =
  createContext<FieldContextValue | null>(null);

/** 입력 Component가 받은 props 중 Field 연결과 겹치는 것 */
export interface FieldControlInput {
  readonly id?: string | undefined;
  readonly "aria-describedby"?: string | undefined;
  readonly "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling" | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly required?: boolean | undefined;
}

/** 입력 요소에 붙일 연결 props */
export interface FieldControlProps {
  readonly id: string | undefined;
  readonly "aria-describedby": string | undefined;
  readonly "aria-invalid": boolean | "true" | "false" | "grammar" | "spelling" | undefined;
  readonly "data-invalid": "" | undefined;
  readonly disabled: boolean | undefined;
  readonly required: boolean | undefined;
}

/** 직접 준 값(id, disabled 등)이 Field 값을 이긴다. `aria-describedby`는 Field 것 뒤에 이어 붙인다. */
export function useFieldControl(props: FieldControlInput): FieldControlProps {
  const field = use(FieldContext);
  const invalid = props.invalid ?? field?.invalid ?? false;
  const describedBy =
    [field?.describedBy, props["aria-describedby"]].filter(Boolean).join(" ") || undefined;

  return {
    id: props.id ?? field?.controlId,
    "aria-describedby": describedBy,
    "aria-invalid": invalid ? true : props["aria-invalid"],
    "data-invalid": invalid ? "" : undefined,
    disabled: (props.disabled ?? field?.disabled) || undefined,
    required: (props.required ?? field?.required) || undefined,
  };
}
