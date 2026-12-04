"use client";

import { use, useEffect } from "react";

import { FieldContext } from "../../_internal/hooks/useFieldControl";

/** 기본 오류 문구를 둘러싼 Field에 올리고, 바뀌거나 사라지면 지운다. Field 밖이면 하는 일이 없다. */
export function useFieldErrorReport(message: string | undefined): void {
  const report = use(FieldContext)?.reportError;
  useEffect(() => {
    if (!report) return undefined;
    report(message);

    return () => report(undefined);
  }, [report, message]);
}
