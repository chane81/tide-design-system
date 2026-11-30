import { maskitoTransform, type MaskitoOptions, type MaskitoPreprocessor } from "@maskito/core";
import { maskitoNumber, type MaskitoNumberParams } from "@maskito/kit";

import type { NumberFormatter, NumericFormatOptions } from "../types";
import { toLibraryNumericOptions, toNumericString } from "./numericFormat";

/** 만 단위로 묶는다(`1234567` → `123`, `4567`). */
const wanGroups = (digits: string): readonly string[] =>
  digits.match(/\d{1,4}(?=(?:\d{4})*$)/g) ?? [];

/** 숫자 모드 포맷 규칙. 구분자는 `formatNumber`와 같은 방법으로 고른다. */
export function createNumericFormatter(options: NumericFormatOptions): NumberFormatter {
  const separators = toLibraryNumericOptions(options);
  const decimal = separators.decimalSeparator ?? ".";
  const group =
    typeof separators.thousandSeparator === "string" ? separators.thousandSeparator : "";
  const decimalKeys = separators.allowedDecimalSeparators ?? [decimal];
  const prefix = options.prefix ?? "";
  const suffix = options.suffix ?? "";
  const allowNegative = options.allowNegative ?? false;
  const { decimalPlaces } = options;

  const params: MaskitoNumberParams = {
    prefix,
    postfix: suffix,
    thousandSeparator: group,
    decimalSeparator: decimal,
    decimalPseudoSeparators: decimalKeys.filter((key) => key !== decimal),
    maximumFractionDigits: decimalPlaces ?? Infinity,
    minimumFractionDigits: options.fixedDecimalPlaces ? (decimalPlaces ?? 0) : 0,
    minusSign: "-",
    negativePattern: "minusFirst",
    ...(allowNegative ? {} : { min: 0 }),
    ...(options.groupStyle === "wan" ? { thousandSeparatorPattern: wanGroups } : {}),
  };

  /** prefix·suffix를 뺀 숫자 부분. prefix·suffix 안의 점을 소수점으로 보지 않으려고 쓴다. */
  const numberRange = (text: string): [start: number, end: number] => {
    let start = text.startsWith("-") ? 1 : 0;
    if (prefix !== "" && text.startsWith(prefix, start)) start += prefix.length;
    const end =
      suffix !== "" && text.endsWith(suffix) && text.length - suffix.length >= start
        ? text.length - suffix.length
        : text.length;

    return [start, end];
  };

  const decimalIndex = (text: string): number => {
    const [start, end] = numberRange(text);
    const index = text.slice(start, end).indexOf(decimal);

    return index === -1 ? -1 : start + index;
  };

  const parse = (text: string): string => {
    const [start, end] = numberRange(text);
    const body = Array.from(text.slice(start, end))
      .filter((char) => (char >= "0" && char <= "9") || char === decimal)
      .map((char) => (char === decimal ? "." : char))
      .join("");

    return text.startsWith("-") ? `-${body}` : body;
  };

  /** 점이 이미 있으면 새 점은 무시한다. 바로 앞의 점을 넘거나 선택한 점을 바꾸는 것은 Maskito가 처리한다. */
  const singleDecimal: MaskitoPreprocessor = ({ elementState, data }, actionType) => {
    const index = decimalIndex(elementState.value);
    const [from, to] = elementState.selection;
    const passes = from === to ? from === index : from <= index && index < to;
    if (actionType !== "insert" || !decimalKeys.includes(data) || index === -1 || passes) {
      return { elementState, data };
    }

    // 선택을 접고 빈 글자를 넘기면 Maskito가 입력을 취소해 화면의 선택이 그대로 남는다.
    return { elementState: { value: elementState.value, selection: [to, to] }, data: "" };
  };

  const base = maskitoNumber(params);
  const maskOptions: MaskitoOptions = {
    ...base,
    preprocessors: [singleDecimal, ...(base.preprocessors ?? [])],
    postprocessors: [
      ...(base.postprocessors ?? []),
      // prefix·suffix는 값이 있을 때만 보인다.
      (state) => (parse(state.value) === "" ? { value: "", selection: [0, 0] } : state),
    ],
  };

  return {
    maskOptions,
    parse,
    // Maskito 숫자 설정은 처음 한 번만 쓰는 상태를 가져 포맷할 때마다 새로 만든다.
    format: (digits) => {
      const signed = allowNegative ? digits : digits.replace("-", "");

      return signed === ""
        ? ""
        : maskitoTransform(signed.replace(".", decimal), maskitoNumber(params));
    },
    toValue: (digits) => {
      const value = Number.parseFloat(digits);

      return Number.isNaN(value) ? null : value;
    },
    fromValue: (value) =>
      typeof value === "number" ? toNumericString(value, decimalPlaces) : value,
    accepts: (text) =>
      /[0-9０-９]/.test(text) ||
      decimalKeys.some((key) => text.includes(key)) ||
      (allowNegative && text.includes("-")),
  };
}
