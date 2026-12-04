"use client";

import { useEffect, useRef, type ReactElement } from "react";

import { calendarCellClass, calendarPickerItemClass } from "../constants/calendarClass";
import type { CalendarPickerItem } from "../types";

export interface CalendarPickerCellProps {
  item: CalendarPickerItem;
  /** grid의 Tab 정지 칸 */
  isFocused: boolean;
  /** 이 칸으로 DOM 포커스를 옮긴다. grid에 포커스가 있을 때만 `true`다. */
  shouldFocus: boolean;
  onFocusItem: (key: number) => void;
  onSelect: (key: number) => void;
}

/** 연도·월 grid의 칸 하나. 날짜 칸처럼 `gridcell` 안에 `button` 역할 요소를 둔다. */
export function CalendarPickerCell({
  item,
  isFocused,
  shouldFocus,
  onFocusItem,
  onSelect,
}: CalendarPickerCellProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (shouldFocus) ref.current?.focus({ preventScroll: true });
  }, [shouldFocus]);

  return (
    <td
      role="gridcell"
      aria-selected={item.isSelected || undefined}
      aria-disabled={item.isDisabled || undefined}
      className={calendarCellClass}
    >
      <div
        ref={ref}
        role="button"
        tabIndex={item.isDisabled ? undefined : isFocused ? 0 : -1}
        aria-disabled={item.isDisabled || undefined}
        data-selected={item.isSelected || undefined}
        data-outside={item.isOutside || undefined}
        data-disabled={item.isDisabled || undefined}
        className={calendarPickerItemClass}
        // 묶음 밖 해에 포커스를 맞추면 묶음이 바뀌어 칸이 움직이므로 묶음 안 칸만 따라간다.
        onFocus={() => {
          if (!item.isOutside && !item.isDisabled) onFocusItem(item.key);
        }}
        onClick={() => {
          if (!item.isDisabled) onSelect(item.key);
        }}
      >
        {item.label}
      </div>
    </td>
  );
}
