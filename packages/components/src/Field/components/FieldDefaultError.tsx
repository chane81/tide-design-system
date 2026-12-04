"use client";

import type { ReactElement } from "react";

import { useFieldErrorContext } from "../hooks/useFieldErrorContext";
import { FieldErrorMessage } from "./FieldErrorMessage";

/** 앱 `error`가 없을 때 오류 자리. 안쪽 입력이 올린 기본 문구를 보인다. 서버 HTML에는 없다. */
export function FieldDefaultError(): ReactElement | null {
  const context = useFieldErrorContext();
  if (!context?.defaultError) return null;

  return <FieldErrorMessage id={context.errorId}>{context.defaultError}</FieldErrorMessage>;
}
