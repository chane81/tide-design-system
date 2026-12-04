import { afterEach, describe, expect, it, vi } from "vitest";

import { warnOnce } from "./warnOnce";

describe("warnOnce", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("같은 key는 한 번만 경고한다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    warnOnce("same", "첫 경고");
    warnOnce("same", "두 번째 경고");

    expect(warn).toHaveBeenCalledExactlyOnceWith("첫 경고");
  });

  it("production에서는 경고하지 않는다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("NODE_ENV", "production");

    warnOnce("production", "경고");

    expect(warn).not.toHaveBeenCalled();
  });

  it("process가 없는 환경에서도 오류 없이 조용히 지나간다", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("process", undefined);

    expect(() => warnOnce("no-process", "경고")).not.toThrow();
    vi.unstubAllGlobals();

    expect(warn).not.toHaveBeenCalled();
  });
});
