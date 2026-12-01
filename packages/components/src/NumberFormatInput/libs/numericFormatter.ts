import { maskitoTransform, type MaskitoOptions, type MaskitoPreprocessor } from "@maskito/core";
import { maskitoNumber, type MaskitoNumberParams } from "@maskito/kit";

import type { NumberFormatter, NumericFormatOptions } from "../types";
import { resolveSeparators, toNumericString } from "./numericFormat";
import { splitDigits } from "./splitDigits";

/** mask가 늘 버리는 글자 */
const REJECTED = "\0";

/** 숫자 모드 포맷 규칙. 구분자는 `formatNumber`와 같은 방법으로 고른다. */
export function createNumericFormatter(options: NumericFormatOptions): NumberFormatter {
  const { groupSize, group, decimal, decimalKeys } = resolveSeparators(options);
  const prefix = options.prefix ?? "";
  const suffix = options.suffix ?? "";
  const allowNegative = options.allowNegative ?? false;
  const { decimalPlaces } = options;

  const params: MaskitoNumberParams = {
    prefix,
    postfix: suffix,
    thousandSeparator: group,
    // prefix의 글자가 섞여 올 수 있어 Maskito 기본 묶음처럼 끝에 이어진 숫자만 쓴다.
    thousandSeparatorPattern: (integer) => splitDigits(/\d*$/.exec(integer)?.[0] ?? "", groupSize),
    decimalSeparator: decimal,
    decimalPseudoSeparators: decimalKeys.filter((key) => key !== decimal),
    maximumFractionDigits: decimalPlaces ?? Infinity,
    minimumFractionDigits: options.fixedDecimalPlaces ? (decimalPlaces ?? 0) : 0,
    minusSign: "-",
    negativePattern: "minusFirst",
    ...(allowNegative ? {} : { min: 0 }),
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

  const numberMask = maskitoNumber({ ...params, postfix: "" }).mask as RegExp;

  /**
   * mask는 숫자 사이의 글자가 suffix에도 있으면 suffix로 받고 뒤 숫자를 버린다. 그래서 숫자에 쓸 수 없는 글자를 미리 바꾼다.
   * fixed는 넣는 글자 수만큼 덮어쓰므로 지우지 않고 길이를 유지한다(ADR 0043).
   */
  const protectDigits: MaskitoPreprocessor = ({ elementState, data }, actionType) => {
    const { value, selection } = elementState;
    const [from, to] = selection;
    const [, end] = numberRange(value);
    if (actionType !== "insert" || suffix === "" || from > end) return { elementState, data };

    const keepsSuffix =
      data.endsWith(suffix) &&
      /\d/.test(data.slice(0, -suffix.length)) &&
      !/\d/.test(value.slice(to, end));
    const bodyEnd = data.length - (keepsSuffix ? suffix.length : 0);
    let accepted = value.slice(0, from);
    let body = "";
    for (const char of data.slice(0, bodyEnd)) {
      const isNumber = numberMask.test(accepted + char);
      // 끝에 suffix의 일부만 왔으면 그 안의 숫자(`m2`의 2)도 값에 넣지 않는다.
      if (!isNumber && suffix.includes(data.slice(body.length, bodyEnd).trimEnd())) break;
      if (isNumber) accepted += char;
      body += isNumber ? char : REJECTED.repeat(char.length);
    }

    return { elementState, data: body.padEnd(bodyEnd, REJECTED) + data.slice(bodyEnd) };
  };

  const base = maskitoNumber(params);
  const maskOptions: MaskitoOptions = {
    ...base,
    // Maskito가 prefix·suffix를 빼고 점과 부호를 정리한 뒤에 봐야 한다.
    preprocessors: [singleDecimal, ...(base.preprocessors ?? []), protectDigits],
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
