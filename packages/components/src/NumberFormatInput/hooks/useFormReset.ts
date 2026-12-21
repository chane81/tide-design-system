"use client";
import { useEffect, useEffectEvent, type RefObject } from "react";

/** 입력 요소가 속한 폼(`form` 속성 포함)이 reset되면 `onReset`을 부른다. */
export function useFormReset(
  ref: RefObject<HTMLInputElement | null>,
  formId: string | undefined,
  onReset: () => void,
): void {
  const handleReset = useEffectEvent(onReset);

  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const listener = (): void => handleReset();
    form.addEventListener("reset", listener);

    return () => form.removeEventListener("reset", listener);
  }, [ref, formId]);
}
