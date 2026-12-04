"use client";

import { toCalendarDate, type CalendarDate } from "@internationalized/date";
import { CalendarIcon } from "@tide-design/icons";
import { useMemo, useRef, useState, type ReactElement } from "react";
import {
  mergeProps,
  mergeRefs,
  useButton,
  useDatePicker,
  type AriaDatePickerProps,
} from "react-aria";
import { useDatePickerState, type DateValue } from "react-stately";

import { inputGroupClass, inputSizeClass } from "../../_internal/constants/inputClass";
import { useFieldGroupControl } from "../../_internal/hooks/useFieldGroupControl";
import { cn } from "../../_internal/libs/cn";
import { IconButton } from "../../IconButton/IconButton";
import type { DatePickerProps } from "../DatePicker";
import { defaultDateFormat } from "../constants/dateFormat";
import { calendarButtonClass, calendarButtonSize, groupClass } from "../constants/datePickerClass";
import { resolveDateFormat } from "../libs/dateFormat";
import { useOpenOnFocus } from "../hooks/useOpenOnFocus";
import { parseIsoDate, toIsoDate } from "../libs/isoDate";
import { Calendar } from "./Calendar";
import { DatePickerPopover } from "./DatePickerPopover";
import { DateSegments } from "./DateSegments";

export type DatePickerGroupProps = Omit<DatePickerProps, "locale">;

const toIso = (date: DateValue): string => toIsoDate(toCalendarDate(date));

/** `I18nProvider` 안에서 그리는 DatePicker 본체. group(칸 + 달력 버튼)과 Popover 달력을 조립한다. */
export function DatePickerGroup({
  value,
  defaultValue,
  onValueChange,
  onOpenChange,
  name,
  form,
  size = "md",
  invalid,
  disabled,
  readOnly = false,
  required,
  min,
  max,
  isDateUnavailable,
  format = defaultDateFormat,
  id,
  ref,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...props
}: DatePickerGroupProps): ReactElement {
  const groupRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const control = useFieldGroupControl(
    {
      id,
      invalid,
      disabled,
      required,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    () => groupRef.current?.querySelector<HTMLElement>("[data-segment]")?.focus(),
  );

  // 같은 문자열이면 같은 객체를 넘긴다. 새 객체가 오면 React Aria가 입력 중인 칸을 값으로 되돌린다.
  const controlled = useMemo(
    () => (value === undefined ? undefined : parseIsoDate(value)),
    [value],
  );
  const [initial] = useState(() => parseIsoDate(defaultValue));
  const minValue = useMemo(() => parseIsoDate(min), [min]);
  const maxValue = useMemo(() => parseIsoDate(max), [max]);
  const unavailable = useMemo(
    () => (isDateUnavailable ? (date: DateValue) => isDateUnavailable(toIso(date)) : undefined),
    [isDateUnavailable],
  );
  const parts = useMemo(() => resolveDateFormat(format), [format]);

  const pickerProps: AriaDatePickerProps<CalendarDate> = {
    id: control.id,
    "aria-label": ariaLabel,
    "aria-labelledby": control["aria-labelledby"],
    "aria-describedby": control["aria-describedby"],
    value: controlled,
    defaultValue: initial,
    onChange: (date) => onValueChange?.(date ? toIso(date) : null),
    onOpenChange,
    minValue,
    maxValue,
    isDateUnavailable: unavailable,
    isDisabled: control.disabled,
    isReadOnly: readOnly,
    isRequired: control.required,
    name,
    form,
    validationBehavior: "native",
    shouldForceLeadingZeros: true,
  };
  const state = useDatePickerState(pickerProps);
  const aria = useDatePicker(pickerProps, state, groupRef);
  const openOnFocus = useOpenOnFocus({
    state,
    groupRef,
    popoverRef,
    enabled: !control.disabled && !readOnly,
  });
  const { buttonProps } = useButton(
    { ...aria.buttonProps, onPress: openOnFocus.openCalendar },
    buttonRef,
  );
  // 달력은 칸 입력이 끝난 값만 따라간다. 치는 중(일 칸의 `1`)에는 직전 값을 보인다.
  const [entering, setEntering] = useState(false);
  const fieldValue = state.value ? toIso(state.value) : null;
  const [calendarValue, setCalendarValue] = useState(fieldValue);
  if (!entering && calendarValue !== fieldValue) setCalendarValue(fieldValue);
  const mergedRef = useMemo(() => mergeRefs(ref, groupRef), [ref, groupRef]);
  const showInvalid = control.invalid || aria.isInvalid;

  return (
    <>
      <div
        {...mergeProps(props, aria.groupProps, openOnFocus.groupProps)}
        ref={mergedRef}
        data-invalid={showInvalid ? "" : undefined}
        data-disabled={control.disabled ? "" : undefined}
        data-open={state.isOpen ? "" : undefined}
        className={cn(inputSizeClass[size], inputGroupClass, groupClass, className)}
      >
        <DateSegments
          fieldProps={aria.fieldProps}
          parts={parts}
          invalid={showInvalid}
          onEntryChange={setEntering}
        />
        <IconButton
          {...buttonProps}
          ref={buttonRef}
          aria-label={aria.buttonProps["aria-label"] ?? ""}
          variant="ghost"
          color="neutral"
          size={calendarButtonSize[size]}
          className={calendarButtonClass[size]}
        >
          <CalendarIcon />
        </IconButton>
      </div>
      <DatePickerPopover
        state={state}
        groupRef={groupRef}
        popoverRef={popoverRef}
        dialogProps={aria.dialogProps}
        fieldMode={openOnFocus.fieldMode}
      >
        <Calendar
          value={calendarValue}
          onValueChange={(next) => {
            const date = parseIsoDate(next);
            if (date) state.setDateValue(date);
          }}
          min={min}
          max={max}
          isDateUnavailable={isDateUnavailable}
        />
      </DatePickerPopover>
    </>
  );
}
