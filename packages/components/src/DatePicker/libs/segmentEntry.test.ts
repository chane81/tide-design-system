import { describe, expect, it } from "vitest";

import { enterSegmentDigit, eraseSegmentDigit } from "./segmentEntry";

describe("enterSegmentDigit", () => {
  it("일(최대 31)은 1을 치면 이어 받고, 2를 더 쳐 두 자리가 되면 끝난다", () => {
    expect(enterSegmentDigit("", "1", 31)).toBe("1");
    expect(enterSegmentDigit("1", "2", 31)).toBe("");
  });

  it("일에 4를 치면 40이 31을 넘으므로 바로 끝난다", () => {
    expect(enterSegmentDigit("", "4", 31)).toBe("");
    expect(enterSegmentDigit("", "3", 31)).toBe("3");
  });

  it("월(최대 12)은 2부터 바로 끝나고 0·1은 이어 받는다", () => {
    expect(enterSegmentDigit("", "2", 12)).toBe("");
    expect(enterSegmentDigit("", "0", 12)).toBe("0");
    expect(enterSegmentDigit("0", "5", 12)).toBe("");
  });

  it("연(최대 9999)은 네 자리가 되어야 끝난다", () => {
    expect(enterSegmentDigit("", "2", 9999)).toBe("2");
    expect(enterSegmentDigit("20", "2", 9999)).toBe("202");
    expect(enterSegmentDigit("202", "6", 9999)).toBe("");
  });

  it("숫자가 아닌 키는 받지 않는다", () => {
    expect(enterSegmentDigit("1", "a", 31)).toBeNull();
  });
});

describe("eraseSegmentDigit", () => {
  it("끝 자리를 지운 나머지를 이어 받고, 0이나 빈 값이면 끝난다", () => {
    expect(eraseSegmentDigit("12")).toBe("1");
    expect(eraseSegmentDigit("01")).toBe("");
    expect(eraseSegmentDigit("dd")).toBe("");
  });
});
