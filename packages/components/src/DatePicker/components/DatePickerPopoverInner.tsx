"use client";
import type { ReactElement } from "react";
import { DismissButton, mergeProps, useDialog } from "react-aria";

import { useOverlayTheme } from "../../_internal/hooks/useOverlayTheme";
import { usePopoverOverlay } from "../../_internal/hooks/usePopoverOverlay";
import { popoverClass } from "../constants/datePickerClass";
import type { DatePickerPopoverProps } from "./DatePickerPopover";

/** DOM에 있는 동안만 portal 안에서 렌더한다. 역할 hook(useDialog)은 portal 안쪽에서 부른다(ADR 0018). */
export function DatePickerPopoverInner({
  state,
  groupRef,
  popoverRef,
  dialogProps: ariaDialogProps,
  children,
}: DatePickerPopoverProps): ReactElement {
  useOverlayTheme(groupRef, popoverRef);
  const { overlayProps } = usePopoverOverlay(
    { triggerRef: groupRef, popoverRef, placement: "bottom start", offset: 4 },
    state,
  );
  const { dialogProps } = useDialog(ariaDialogProps, popoverRef);

  return (
    <div
      {...mergeProps(overlayProps, dialogProps)}
      id={ariaDialogProps.id}
      ref={popoverRef}
      data-open={state.isOpen ? "" : undefined}
      className={popoverClass}
    >
      {/* 스크린리더 사용자가 Esc 없이 닫을 수 있는 숨은 버튼. Tab 순서에는 없다. */}
      <DismissButton onDismiss={state.close} />
      {children}
      <DismissButton onDismiss={state.close} />
    </div>
  );
}
