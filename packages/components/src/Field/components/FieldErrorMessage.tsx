import { CircleExclamationPointIcon } from "@tide-design/icons";
import type { ReactElement, ReactNode } from "react";

export interface FieldErrorMessageProps {
  readonly id: string;
  readonly children: ReactNode;
}

export function FieldErrorMessage({ id, children }: FieldErrorMessageProps): ReactElement {
  return (
    <p id={id} className="flex items-start gap-1 text-body-sm text-danger">
      {/* 색만으로 오류를 알리지 않도록 아이콘을 함께 둔다. */}
      <CircleExclamationPointIcon size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
