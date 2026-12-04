"use client";
// 서버 컴포넌트인 Field 대신 group 입력 등록 상태를 갖는다. label과 입력을 함께 그려야 등록에 따라 label을 바꿀 수 있다.

import { useCallback, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";

import { FieldContext, type FieldContextValue } from "../../_internal/hooks/useFieldControl";
import { useFieldErrorContext } from "../hooks/useFieldErrorContext";

export interface FieldLabelledControlProps {
  /** Field가 정한 연결 값. 서버에서 넘어오므로 함수는 담지 않는다. */
  readonly value: Omit<FieldContextValue, "registerGroupInput" | "reportError">;
  /** `<Field group>`이면 처음부터 `<label for>`를 쓰지 않는다. */
  readonly group: boolean;
  readonly label: ReactNode;
  readonly children: ReactNode;
}

const labelClass = "text-label-md text-default";
const noop = (): void => {};

export function FieldLabelledControl({
  value,
  group,
  label,
  children,
}: FieldLabelledControlProps): ReactElement {
  const [hasGroupInput, setHasGroupInput] = useState(false);
  const labelClickRef = useRef<(() => void) | undefined>(undefined);
  const registerGroupInput = useCallback((onLabelClick?: () => void) => {
    labelClickRef.current = onLabelClick;
    setHasGroupInput(true);

    return () => {
      labelClickRef.current = undefined;
      setHasGroupInput(false);
    };
  }, []);
  const fieldError = useFieldErrorContext();
  // 기본 문구는 앱 error가 없을 때만 보이므로 오류 id를 설명 뒤에 더하기만 하면 된다.
  const describedBy = fieldError?.defaultError
    ? [value.describedBy, fieldError.errorId].filter(Boolean).join(" ")
    : value.describedBy;
  const reportError = fieldError?.reportError ?? noop;
  const contextValue = useMemo(
    () => ({ ...value, describedBy, registerGroupInput, reportError }),
    [value, describedBy, registerGroupInput, reportError],
  );

  return (
    <>
      {/* label for는 입력 요소 하나만 가리키므로 묶음·group 입력은 aria-labelledby로 이 요소를 가리킨다(ADR 0013). */}
      {group || hasGroupInput ? (
        <span
          id={value.labelId}
          // <label for>처럼 누르면 group 입력의 첫 칸으로 포커스를 보낸다. 키보드 사용자는 입력에 바로 Tab한다.
          onClick={hasGroupInput ? () => labelClickRef.current?.() : undefined}
          className={labelClass}
        >
          {label}
        </span>
      ) : (
        <label id={value.labelId} htmlFor={value.controlId} className={labelClass}>
          {label}
        </label>
      )}
      <FieldContext value={contextValue}>{children}</FieldContext>
    </>
  );
}
