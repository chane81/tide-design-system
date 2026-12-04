"use client";

import { toCalendarDate, type CalendarDate } from "@internationalized/date";
import { CalendarIcon } from "@tide-design/icons";
import { useImperativeHandle, useMemo, useRef, useState, type ReactElement } from "react";
import { mergeProps, useDatePicker, useLocale, type AriaDatePickerProps } from "react-aria";
import { useDatePickerState, type DateValue } from "react-stately";

import { inputGroupClass, inputSizeClass } from "../../_internal/constants/inputClass";
import { useFieldGroupControl } from "../../_internal/hooks/useFieldGroupControl";
import { cn } from "../../_internal/libs/cn";
import type { DatePickerProps } from "../DatePicker";
import { defaultDateFormat } from "../constants/dateFormat";
import { calendarIconClass, groupClass } from "../constants/datePickerClass";
import { resolveDateFormat } from "../libs/dateFormat";
import { getDefaultError } from "../libs/defaultError";
import { useFieldErrorReport } from "../hooks/useFieldErrorReport";
import { useOpenOnFocus } from "../hooks/useOpenOnFocus";
import { toUnavailableMatcher } from "../libs/dateUnavailable";
import { parseIsoDate, toIsoDate } from "../libs/isoDate";
import { Calendar } from "./Calendar";
import { DatePickerPopover } from "./DatePickerPopover";
import { DateSegments } from "./DateSegments";

export type DatePickerGroupProps = Omit<DatePickerProps, "locale">;

const toIso = (date: DateValue): string => toIsoDate(toCalendarDate(date));

/** `I18nProvider` 안에서 그리는 DatePicker 본체. group(칸 + 장식 달력 아이콘)과 Popover 달력을 조립한다. */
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
  const focusFirstSegment = (options?: FocusOptions): void =>
    groupRef.current?.querySelector<HTMLElement>("[data-segment]")?.focus(options);
  const control = useFieldGroupControl(
    {
      id,
      invalid,
      disabled,
      required,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    focusFirstSegment,
  );
  // group은 포커스를 받지 않는다. 폼 라이브러리가 오류 입력에 ref.focus()를 부르면 첫 칸으로 보낸다.
  // 대입 대신 defineProperty: prototype의 focus를 accessor로 바꾸는 환경(Storybook)에서는 대입이 setter로 간다.
  useImperativeHandle(ref, () => {
    const group = groupRef.current as HTMLDivElement;
    Object.defineProperty(group, "focus", {
      configurable: true,
      writable: true,
      value: focusFirstSegment,
    });

    return group;
  }, []);

  // 같은 문자열이면 같은 객체를 넘긴다. 새 객체가 오면 React Aria가 입력 중인 칸을 값으로 되돌린다.
  const controlled = useMemo(
    () => (value === undefined ? undefined : parseIsoDate(value)),
    [value],
  );
  const [initial] = useState(() => parseIsoDate(defaultValue));
  const minValue = useMemo(() => parseIsoDate(min), [min]);
  const maxValue = useMemo(() => parseIsoDate(max), [max]);
  const { locale } = useLocale();
  const unavailable = useMemo(
    () => toUnavailableMatcher(isDateUnavailable, locale),
    [isDateUnavailable, locale],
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
  // react-stately 문구는 브라우저 언어를 따르므로 DatePicker locale로 다시 만든다.
  useFieldErrorReport(
    getDefaultError({
      validation: state.displayValidation,
      min: minValue,
      max: maxValue,
      parts,
      locale,
    }),
  );
  const openOnFocus = useOpenOnFocus({
    state,
    groupRef,
    popoverRef,
    enabled: !control.disabled && !readOnly,
  });
  // 버튼을 그리지 않아 dialog 이름을 buttonId 대신 자기 aria-label(「달력」)과 label로 잇는다.
  const dialogProps = {
    id: aria.dialogProps.id,
    "aria-label": aria.buttonProps["aria-label"],
    "aria-labelledby": `${aria.dialogProps.id} ${aria.groupProps["aria-labelledby"] ?? ""}`.trim(),
  };
  // 달력은 칸 입력이 끝난 값만 따라간다. 치는 중(일 칸의 `1`)에는 직전 값을 보인다.
  const [entering, setEntering] = useState(false);
  const fieldValue = state.value ? toIso(state.value) : null;
  const [calendarValue, setCalendarValue] = useState(fieldValue);
  if (!entering && calendarValue !== fieldValue) setCalendarValue(fieldValue);
  const showInvalid = control.invalid || aria.isInvalid;

  return (
    <>
      <div
        {...mergeProps(props, aria.groupProps, openOnFocus.groupProps)}
        ref={groupRef}
        data-invalid={showInvalid ? "" : undefined}
        data-disabled={control.disabled ? "" : undefined}
        data-open={state.isOpen ? "" : undefined}
        aria-controls={state.isOpen ? dialogProps.id : undefined}
        className={cn(inputSizeClass[size], inputGroupClass, groupClass, className)}
      >
        <DateSegments
          fieldProps={aria.fieldProps}
          parts={parts}
          invalid={showInvalid}
          onEntryChange={setEntering}
        />
        <CalendarIcon className={calendarIconClass[size]} />
      </div>
      <DatePickerPopover
        state={state}
        groupRef={groupRef}
        popoverRef={popoverRef}
        dialogProps={dialogProps}
        fieldMode={openOnFocus.fieldMode}
      >
        <Calendar
          value={calendarValue}
          onValueChange={(next) => {
            const date = parseIsoDate(next);
            if (date) state.setDateValue(date);
          }}
          // setDateValue는 달력을 닫으므로 연도·월 화면은 값만 바꾼다.
          onPickerValueChange={(next) => {
            const date = parseIsoDate(next);
            if (!date) return;
            state.setValue(date);
            state.commitValidation();
          }}
          readOnly={readOnly}
          disabled={control.disabled}
          min={min}
          max={max}
          isDateUnavailable={isDateUnavailable}
        />
      </DatePickerPopover>
    </>
  );
}
