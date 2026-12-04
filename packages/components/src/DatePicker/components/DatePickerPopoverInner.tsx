"use client";
import { useEffect, type ReactElement } from "react";
import { DismissButton, useInteractOutside } from "react-aria";

import { useOverlayTheme } from "../../_internal/hooks/useOverlayTheme";
import { usePopoverOverlay } from "../../_internal/hooks/usePopoverOverlay";
import { popoverClass } from "../constants/datePickerClass";
import type { DatePickerPopoverProps } from "./DatePickerPopover";

/** DOM에 있는 동안만 portal 안에서 렌더한다. 칸 포커스로 열렸으면(`fieldMode`) 포커스를 칸에 둔다. */
export function DatePickerPopoverInner({
  state,
  groupRef,
  popoverRef,
  dialogProps,
  fieldMode,
  children,
}: DatePickerPopoverProps): ReactElement {
  useOverlayTheme(groupRef, popoverRef);
  const isInGroup = (element: Element): boolean => groupRef.current?.contains(element) === true;
  const { overlayProps } = usePopoverOverlay(
    {
      triggerRef: groupRef,
      popoverRef,
      placement: "bottom start",
      offset: 4,
      nonModal: fieldMode,
      shouldCloseOnInteractOutside: fieldMode ? (element) => !isInGroup(element) : undefined,
    },
    state,
  );
  // non-modal이면 React Aria가 바깥 클릭으로 닫지 않는다. 칸이 있는 group은 바깥으로 보지 않는다.
  useInteractOutside({
    ref: popoverRef,
    isDisabled: !fieldMode || !state.isOpen,
    onInteractOutside: (event) => {
      if (!(event.target instanceof Element && isInGroup(event.target))) state.close();
    },
  });

  // useDialog는 열릴 때 dialog로 포커스를 옮기므로 쓰지 않고, Alt+↓로 열 때만 grid로 옮긴다.
  useEffect(() => {
    const popover = popoverRef.current;
    if (fieldMode || !state.isOpen || !popover || popover.contains(document.activeElement)) return;
    popover.querySelector<HTMLElement>('[role="gridcell"] [tabindex="0"]')?.focus();
  }, [fieldMode, state.isOpen, popoverRef]);

  return (
    <div
      {...overlayProps}
      id={dialogProps.id}
      role="dialog"
      tabIndex={-1}
      aria-label={dialogProps["aria-label"]}
      aria-labelledby={dialogProps["aria-labelledby"]}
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
