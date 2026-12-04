"use client";
import type { ReactElement, ReactNode, RefObject } from "react";
import type { AriaDialogProps } from "react-aria";
import type { DatePickerState } from "react-stately";

import { OverlayPortal } from "../../_internal/components/OverlayPortal";
import { useOverlayPresence } from "../../_internal/hooks/useOverlayPresence";
import { DatePickerPopoverInner } from "./DatePickerPopoverInner";

export interface DatePickerPopoverProps {
  readonly state: DatePickerState;
  /** 위치 기준인 group 요소 */
  readonly groupRef: RefObject<HTMLDivElement | null>;
  readonly popoverRef: RefObject<HTMLDivElement | null>;
  /** `useDatePicker`의 `dialogProps` */
  readonly dialogProps: AriaDialogProps;
  /** 달력 */
  readonly children: ReactNode;
}

// 달력 칸에 포커스가 들어가므로 FocusScope(restoreFocus)로 감싸 닫히면 달력 버튼으로 포커스를 돌린다.
export function DatePickerPopover(props: DatePickerPopoverProps): ReactElement | null {
  const present = useOverlayPresence(props.state.isOpen, props.popoverRef);
  if (!present) return null;

  return (
    <OverlayPortal isExiting={!props.state.isOpen}>
      <DatePickerPopoverInner {...props} />
    </OverlayPortal>
  );
}
