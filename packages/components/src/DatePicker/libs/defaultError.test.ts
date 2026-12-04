import { parseDate } from "@internationalized/date";
import { describe, expect, it } from "vitest";

import { parseDateFormat } from "./dateFormat";
import { getDefaultError, type DefaultErrorInput } from "./defaultError";

const valid = { rangeUnderflow: false, rangeOverflow: false, badInput: false };
const base: DefaultErrorInput = {
  validation: { isInvalid: false, validationDetails: valid },
  min: parseDate("2026-12-01"),
  max: parseDate("2026-12-31"),
  parts: parseDateFormat("yyyy-MM-dd") ?? [],
  locale: "ko-KR",
};
const invalid = (details: Partial<typeof valid>): DefaultErrorInput["validation"] => ({
  isInvalid: true,
  validationDetails: { ...valid, ...details },
});

describe("getDefaultError", () => {
  it("오류가 아니면 문구가 없다", () => {
    expect(getDefaultError(base)).toBeUndefined();
  });

  it("막힌 날·min·max 밖 문구를 locale 언어로 만든다", () => {
    expect(getDefaultError({ ...base, validation: invalid({ badInput: true }) })).toBe(
      "선택한 날짜를 사용할 수 없습니다.",
    );
    expect(getDefaultError({ ...base, validation: invalid({ rangeUnderflow: true }) })).toBe(
      "값은 2026-12-01 이후여야 합니다.",
    );
    expect(
      getDefaultError({ ...base, locale: "en-US", validation: invalid({ rangeOverflow: true }) }),
    ).toBe("Value must be 2026-12-31 or earlier.");
  });

  it("경계 날짜는 format대로 적는다", () => {
    const parts = parseDateFormat("dd.MM.yyyy") ?? [];
    expect(getDefaultError({ ...base, parts, validation: invalid({ rangeUnderflow: true }) })).toBe(
      "값은 01.12.2026 이후여야 합니다.",
    );
  });

  it("사전에 없는 언어는 영어, ko 지역 변형은 한국어다", () => {
    const validation = invalid({ badInput: true });
    expect(getDefaultError({ ...base, locale: "ja-JP", validation })).toBe(
      "Selected date unavailable.",
    );
    expect(getDefaultError({ ...base, locale: "ko-KR-u-fw-mon", validation })).toBe(
      "선택한 날짜를 사용할 수 없습니다.",
    );
  });

  it("두 오류가 겹치면 이어 붙이고, 빈 값 같은 그 밖의 오류는 문구가 없다", () => {
    expect(
      getDefaultError({ ...base, validation: invalid({ rangeUnderflow: true, badInput: true }) }),
    ).toBe("값은 2026-12-01 이후여야 합니다. 선택한 날짜를 사용할 수 없습니다.");
    expect(getDefaultError({ ...base, validation: invalid({}) })).toBeUndefined();
  });
});
