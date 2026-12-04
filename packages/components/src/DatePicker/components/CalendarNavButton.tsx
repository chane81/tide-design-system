"use client";

import { useRef, type ReactElement, type ReactNode } from "react";
import { useButton, type AriaButtonProps } from "react-aria";

import { IconButton } from "../../IconButton/IconButton";

export interface CalendarNavButtonProps extends AriaButtonProps {
  /** chevron 아이콘 */
  children: ReactNode;
}

/** 달력 머리의 이전·다음 버튼 */
export function CalendarNavButton({ children, ...props }: CalendarNavButtonProps): ReactElement {
  const ref = useRef<HTMLButtonElement>(null);
  const { buttonProps } = useButton(props, ref);

  return (
    <IconButton
      {...buttonProps}
      ref={ref}
      aria-label={props["aria-label"] ?? ""}
      variant="ghost"
      color="neutral"
      size="sm"
    >
      {children}
    </IconButton>
  );
}
