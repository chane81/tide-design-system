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
  /** dialog id와 이름(`aria-label`·`aria-labelledby`) */
  readonly dialogProps: AriaDialogProps;
  /** 칸 포커스로 열려 포커스가 칸에 있으면 `true`. non-modal로 두고 포커스를 옮기지 않는다. */
  readonly fieldMode: boolean;
  /** 달력 */
  readonly children: ReactNode;
}

// FocusScope(restoreFocus)는 열 때 포커스가 있던 곳(칸)으로 닫힌 뒤 포커스를 돌린다.
export function DatePickerPopover(props: DatePickerPopoverProps): ReactElement | null {
  const present = useOverlayPresence(props.state.isOpen, props.popoverRef);
  if (!present) return null;

  return (
    <OverlayPortal isExiting={!props.state.isOpen} containFocus={!props.fieldMode}>
      <DatePickerPopoverInner {...props} />
    </OverlayPortal>
  );
}
