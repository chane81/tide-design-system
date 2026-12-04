/** 기본 오류 문구. 내용은 react-stately 3.51.0 날짜 검증 문구와 같다. 사전에 없는 언어는 `en`을 쓴다. */
export const defaultErrorStrings = {
  ko: {
    rangeUnderflow: (min: string) => `값은 ${min} 이후여야 합니다.`,
    rangeOverflow: (max: string) => `값은 ${max} 이전이어야 합니다.`,
    unavailableDate: "선택한 날짜를 사용할 수 없습니다.",
  },
  en: {
    rangeUnderflow: (min: string) => `Value must be ${min} or later.`,
    rangeOverflow: (max: string) => `Value must be ${max} or earlier.`,
    unavailableDate: "Selected date unavailable.",
  },
} as const satisfies Record<string, DefaultErrorStrings>;

export interface DefaultErrorStrings {
  readonly rangeUnderflow: (min: string) => string;
  readonly rangeOverflow: (max: string) => string;
  readonly unavailableDate: string;
}
