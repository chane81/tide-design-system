"use client";

import { useState, type KeyboardEvent, type ReactElement } from "react";
import { useLocale } from "react-aria";

import { pickerColumns } from "../constants/calendarPicker";
import { calendarPickerGridClass } from "../constants/calendarClass";
import { nextPickerKey, type PickerKeyRange } from "../libs/calendarPicker";
import type { CalendarPickerItem } from "../types";
import { CalendarPickerCell } from "./CalendarPickerCell";

export interface CalendarPickerGridProps {
  "aria-label": string;
  /** 3열로 놓을 칸. 12개 */
  items: CalendarPickerItem[];
  focusedKey: number;
  /** 방향키 등으로 옮길 키. 범위 안으로 맞춘 값이다. */
  onFocusedKeyChange: (key: number) => void;
  onSelect: (key: number) => void;
  range: PickerKeyRange;
}

/** 연도·월 화면의 grid(APG grid 패턴). 화면에 들어오면 포커스 칸으로 포커스를 옮긴다. */
export function CalendarPickerGrid({
  "aria-label": ariaLabel,
  items,
  focusedKey,
  onFocusedKeyChange,
  onSelect,
  range,
}: CalendarPickerGridProps): ReactElement {
  const { direction } = useLocale();
  const [isFocusWithin, setFocusWithin] = useState(true);
  const rows = Array.from({ length: Math.ceil(items.length / pickerColumns) }, (_, row) =>
    items.slice(row * pickerColumns, (row + 1) * pickerColumns),
  );

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>): void => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(focusedKey);

      return;
    }
    const next = nextPickerKey(event.key, focusedKey, range, direction === "rtl");
    if (next === null) return;
    event.preventDefault();
    onFocusedKeyChange(next);
  };

  return (
    <table
      role="grid"
      aria-label={ariaLabel}
      className={calendarPickerGridClass}
      onKeyDown={onKeyDown}
      onFocus={() => setFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
      }}
    >
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((item) => (
              <CalendarPickerCell
                key={item.key}
                item={item}
                isFocused={item.key === focusedKey}
                shouldFocus={isFocusWithin && item.key === focusedKey}
                onFocusItem={onFocusedKeyChange}
                onSelect={onSelect}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
