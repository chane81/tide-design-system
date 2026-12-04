"use client";
// 서버 컴포넌트인 Field 대신 안쪽 입력이 올린 기본 오류 문구를 갖고, 루트 오류 표시에 더한다.

import { useMemo, useState, type ComponentProps, type ReactElement } from "react";

import { FieldErrorContext } from "../hooks/useFieldErrorContext";

export interface FieldRootProps extends ComponentProps<"div"> {
  /** Field가 서버에서 정한 오류 상태 */
  readonly invalid: boolean;
  readonly disabled: boolean;
  /** 앱 `error`가 보이는지. 보이면 기본 문구를 쓰지 않는다. */
  readonly showError: boolean;
  /** 기본 문구를 보이지 않는다. 오류 상태(`data-invalid`)는 남는다. */
  readonly noDefaultError: boolean;
  readonly errorId: string;
}

export function FieldRoot({
  invalid,
  disabled,
  showError,
  noDefaultError,
  errorId,
  className,
  children,
  ...props
}: FieldRootProps): ReactElement {
  const [reported, setReported] = useState<string | undefined>(undefined);
  const defaultError = showError || noDefaultError ? undefined : reported || undefined;
  const contextValue = useMemo(
    () => ({ errorId, defaultError, reportError: setReported }),
    [errorId, defaultError],
  );

  // 속성 순서는 서버 HTML을 바꾸지 않도록 Field가 그리던 순서를 따른다.
  return (
    <FieldErrorContext value={contextValue}>
      <div
        {...props}
        data-invalid={invalid || reported ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={className}
      >
        {children}
      </div>
    </FieldErrorContext>
  );
}
