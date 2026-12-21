"use client";
import { useLayoutEffect, useRef, type RefObject } from "react";

/** 브라우저가 빈 `required` 칸에 쓰는 문구. 브라우저 언어를 따른다. */
function valueMissingMessage(): string {
  const probe = document.createElement("input");
  probe.required = true;

  return probe.validationMessage;
}

/** `required` 칸에 글자(`-` 등)는 있지만 제출 값이 비면 값 없음으로 막는다. */
export function useEmptyValueValidity(
  ref: RefObject<HTMLInputElement | null>,
  isMissing: boolean,
): void {
  const isOwnError = useRef(false);

  useLayoutEffect(() => {
    const element = ref.current;
    // 앱이 ref로 건 setCustomValidity는 지우지 않는다.
    if (!element || (!isMissing && !isOwnError.current)) return;
    element.setCustomValidity(isMissing ? valueMissingMessage() : "");
    isOwnError.current = isMissing;
  }, [ref, isMissing]);
}
