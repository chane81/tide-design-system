"use client";

import { createContext, use, type Context } from "react";

/** FieldRoot가 Field 안쪽에 넘기는 기본 오류 문구 상태 */
export interface FieldErrorContextValue {
  readonly errorId: string;
  /** 지금 보일 기본 오류 문구. 앱 `error`가 보이는 동안은 `undefined`다. */
  readonly defaultError: string | undefined;
  /** 안쪽 입력이 기본 오류 문구를 올린다. `undefined`면 지운다. */
  readonly reportError: (message: string | undefined) => void;
}

export const FieldErrorContext: Context<FieldErrorContextValue | null> =
  createContext<FieldErrorContextValue | null>(null);

export function useFieldErrorContext(): FieldErrorContextValue | null {
  return use(FieldErrorContext);
}
