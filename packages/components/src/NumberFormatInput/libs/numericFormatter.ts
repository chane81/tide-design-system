import { maskitoTransform, type MaskitoOptions, type MaskitoPreprocessor } from "@maskito/core";
import { maskitoNumber, type MaskitoNumberParams } from "@maskito/kit";

import type { NumberFormatter, NumericFormatOptions, NumericRangeOptions } from "../types";
import { createCaretGuard } from "./caretGuard";
import { resolveSeparators, toNumericString } from "./numericFormat";
import { splitDigits } from "./splitDigits";

/** mask가 늘 버리는 글자. fixed는 넣는 글자 수만큼 덮어쓰므로 글자를 지우지 않고 이 글자로 바꾼다(ADR 0043). */
const REJECTED = "\0";

/** 대소문자·전각·호환 글자를 같게 본다(`M2`, `㎡`). */
const fold = (text: string): string => text.normalize("NFKC").toLowerCase();

/** 숫자 모드 포맷 규칙. 구분자는 `formatNumber`와 같은 방법으로 고른다. */
export function createNumericFormatter(
  options: NumericFormatOptions & NumericRangeOptions,
): NumberFormatter {
  const { groupSize, group, decimal, decimalKeys } = resolveSeparators(options);
  const prefix = options.prefix ?? "";
  const suffix = options.suffix ?? "";
  const foldedSuffix = fold(suffix);
  const allowNegative = options.allowNegative ?? false;
  const { decimalPlaces } = options;
  // 옵션은 JSON으로 비교해서 오므로 ±Infinity가 null로 온다. Maskito는 undefined일 때만 기본값을 쓴다.
  const min = options.min ?? undefined;
  const max = options.max ?? undefined;

  const display: MaskitoNumberParams = {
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
  // 바깥에서 받은 value는 범위로 맞추지 않는다. 범위는 사용자가 친 값에만 쓴다.
  const params: MaskitoNumberParams = {
    ...display,
    min: allowNegative ? min : Math.max(min ?? 0, 0),
    max,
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

  /** 글자 앞에 온 suffix 조각의 길이. 숫자나 공백만으로는 조각으로 보지 않고, 이어진 숫자 중간에서 끊지 않는다. */
  const suffixPartLength = (text: string): number => {
    const first = text.charAt(0);
    if (/[0-9０-９-]/.test(first) || decimalKeys.includes(first)) return 0;
    let length = 0;
    while (length < text.length && foldedSuffix.includes(fold(text.slice(0, length + 1)))) {
      length += 1;
    }
    const part = text.slice(0, length);
    const whole = /^[0-9０-９]/.test(text.slice(length)) ? part.replace(/[0-9０-９]+$/, "") : part;

    return whole.trim() === "" ? 0 : whole.length;
  };

  /** 넣는 글자에서 suffix 조각을 가린다. Maskito가 suffix의 점과 숫자를 값으로 읽기 전에 해야 한다. */
  const hideSuffix: MaskitoPreprocessor = ({ elementState, data }, actionType) => {
    if (actionType !== "insert" || suffix === "") return { elementState, data };
    let body = data.slice(0, numberRange(data)[0]);
    let isHidden = false;
    while (body.length < data.length) {
      const rest = data.slice(body.length);
      const length = suffixPartLength(rest);
      isHidden ||= length > 0;
      // suffix 뒤의 점은 바로 뒤에 숫자가 없으면 문장 부호다(`1234 m2.`).
      const isPunctuation =
        isHidden && decimalKeys.includes(rest.charAt(0)) && !/^.[0-9０-９]/.test(rest);
      body += length > 0 || isPunctuation ? REJECTED.repeat(length || 1) : rest.charAt(0);
    }

    return { elementState, data: body };
  };

  const numberMask = maskitoNumber({ ...params, postfix: "" }).mask as RegExp;

  /**
   * mask는 숫자 사이의 글자가 suffix에도 있으면(공백 등) suffix로 받고 뒤 숫자를 버린다. 그래서 숫자에 쓸 수 없는 글자를 가린다.
   * Maskito가 prefix·suffix를 빼고 점과 부호를 정리한 뒤에 해야 한다.
   */
  const keepNumber: MaskitoPreprocessor = ({ elementState, data }, actionType) => {
    const { value, selection } = elementState;
    if (actionType !== "insert" || suffix === "") return { elementState, data };
    let accepted = value.slice(0, selection[0]);
    const body = Array.from(data, (char) => {
      if (!numberMask.test(accepted + char)) return REJECTED.repeat(char.length);
      accepted += char;

      return char;
    }).join("");

    return { elementState, data: body };
  };

  // prefix가 없으면 부호 앞에도 커서를 둘 수 있다.
  const caretGuard =
    prefix === "" && suffix === ""
      ? undefined
      : createCaretGuard((value) => {
          const [start, end] = numberRange(value);

          return [prefix === "" ? 0 : start, end];
        });

  const base = maskitoNumber(params);
  const maskOptions: MaskitoOptions = {
    ...base,
    plugins: [...(base.plugins ?? []), ...(caretGuard ? [caretGuard.plugin] : [])],
    preprocessors: [singleDecimal, hideSuffix, ...(base.preprocessors ?? []), keepNumber],
    postprocessors: [
      ...(base.postprocessors ?? []),
      // prefix·suffix는 값이 있을 때만 보인다.
      (state) => (parse(state.value) === "" ? { value: "", selection: [0, 0] } : state),
    ],
  };

  return {
    maskOptions,
    limitCaret: caretGuard?.limitCaret,
    parse,
    // Maskito 숫자 설정은 처음 한 번만 쓰는 상태를 가져 포맷할 때마다 새로 만든다.
    format: (digits) => {
      const signed = allowNegative ? digits : digits.replace("-", "");

      return signed === ""
        ? ""
        : maskitoTransform(signed.replace(".", decimal), maskitoNumber(display));
    },
    toValue: (digits) => {
      const value = Number.parseFloat(digits);

      return Number.isNaN(value) ? null : value;
    },
    // 큰 수·소수 자리를 지키려고 Number를 거치지 않는다. 치는 중인 `-`·끝의 `.`은 숫자로 보내지 않는다.
    toFormValue: (digits) =>
      Number.isNaN(Number.parseFloat(digits))
        ? ""
        : digits.replace(/\.$/, "").replace(/^(-?)\./, "$10."),
    fromValue: (value) =>
      typeof value === "number" ? toNumericString(value, decimalPlaces) : value,
    accepts: (text) =>
      /[0-9０-９]/.test(text) ||
      decimalKeys.some((key) => text.includes(key)) ||
      (allowNegative && text.includes("-")),
  };
}
