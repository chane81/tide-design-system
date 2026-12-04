// "use client"를 두지 않는다. 서버 컴포넌트도 useId를 쓰고 client Component에 props를 넘길 수 있다(React 19).

import { useId, type ComponentProps, type ReactElement, type ReactNode } from "react";

import { cn } from "../_internal/libs/cn";
import { FieldDefaultError } from "./components/FieldDefaultError";
import { FieldErrorMessage } from "./components/FieldErrorMessage";
import {
  FieldLabelledControl,
  type FieldLabelledControlProps,
} from "./components/FieldLabelledControl";
import { FieldRoot } from "./components/FieldRoot";

export interface FieldOwnProps {
  /** 입력창의 이름이 되는 label. 화면에 보인다. */
  label: ReactNode;
  /** 입력창 아래에 보이는 설명. 입력창의 `aria-describedby`로 연결된다. */
  description?: ReactNode;
  /** 오류 메시지. 오류 상태일 때만 보이고 입력창의 `aria-describedby`로 연결된다. 없으면 안쪽 입력의 기본 문구(DatePicker 등)를 보인다. */
  error?: ReactNode;
  /** 오류 상태. 기본값은 `error`가 있으면 `true`. `false`를 주면 `error`가 있어도 숨긴다. */
  invalid?: boolean;
  /** 안쪽 입력(DatePicker 등)이 올린 기본 오류 문구를 숨긴다. 입력의 오류 상태는 남는다. 기본값 `false`. */
  noDefaultError?: boolean;
  /** 필수 입력. 입력창에 네이티브 `required`가 붙고 label 뒤에 `*`가 보인다(스크린리더는 `required`로 읽는다). */
  required?: boolean;
  /** 비활성. 입력창에 네이티브 `disabled`가 붙는다. */
  disabled?: boolean;
  /** label이 가리킬 입력창 id. 주지 않으면 자동으로 만든다. 오류 요약에서 `#id`로 링크할 때 쓴다. `group`이면 묶음의 id다. */
  htmlFor?: string;
  /** 안에 둔 것이 묶음(`CheckboxGroup`, `RadioGroup`)일 때 `true`. 기본값 `false`. 묶음이 `aria-labelledby`로 label을 쓴다. 날짜 입력처럼 스스로 알리는 group 입력에는 주지 않아도 된다. */
  group?: boolean;
  /** 입력 Component 하나(Input, Textarea, CheckboxGroup, RadioGroup 등) */
  children: ReactNode;
}

export interface FieldProps
  extends FieldOwnProps, Omit<ComponentProps<"div">, keyof FieldOwnProps> {}

const hasContent = (node: ReactNode): boolean =>
  node !== undefined && node !== null && node !== false && node !== "";

/**
 * 입력 Component에 label, 설명, 오류 메시지를 붙이고 `id`·`aria-describedby`·`aria-invalid`·`required`·`disabled`를
 * 자동으로 연결한다. 서버 컴포넌트로 쓸 수 있다.
 * Tide props: `label`, `description`, `error`, `invalid`, `noDefaultError`, `required`, `disabled`, `htmlFor`, `group`, `children` ({@link FieldOwnProps}). 나머지는 `<div>` 속성.
 */
export function Field({
  label,
  description,
  error,
  invalid,
  noDefaultError = false,
  required = false,
  disabled = false,
  htmlFor,
  group = false,
  className,
  children,
  ...props
}: FieldProps): ReactElement {
  const baseId = useId();
  const controlId = htmlFor ?? `${baseId}-control`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const errorId = `${baseId}-error`;

  const isInvalid = invalid ?? hasContent(error);
  const showDescription = hasContent(description);
  const showError = isInvalid && hasContent(error);

  const value: FieldLabelledControlProps["value"] = {
    controlId,
    labelId,
    // 설명 다음에 오류를 읽는다. 화면 순서와 같다.
    describedBy:
      [showDescription ? descriptionId : undefined, showError ? errorId : undefined]
        .filter(Boolean)
        .join(" ") || undefined,
    invalid: isInvalid,
    disabled,
    required,
  };

  const labelContent = (
    <>
      {label}
      {required ? (
        <span aria-hidden="true" className="ms-0.5 text-danger">
          *
        </span>
      ) : null}
    </>
  );

  return (
    <FieldRoot
      {...props}
      invalid={isInvalid}
      disabled={disabled}
      showError={showError}
      noDefaultError={noDefaultError}
      errorId={errorId}
      className={cn("flex flex-col gap-1.5", className)}
    >
      <FieldLabelledControl value={value} group={group} label={labelContent}>
        {children}
      </FieldLabelledControl>
      {showDescription ? (
        <p id={descriptionId} className="text-body-sm text-muted">
          {description}
        </p>
      ) : null}
      {/* 자식 수와 순서를 그대로 둬야 안쪽 useId 값이 서버 HTML과 같다. */}
      {showError ? (
        <FieldErrorMessage id={errorId}>{error}</FieldErrorMessage>
      ) : (
        <FieldDefaultError />
      )}
    </FieldRoot>
  );
}
