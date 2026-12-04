import type { InputSize } from "../../_internal/constants/inputClass";
import { overlaySurfaceClass, popoverMotionClass } from "../../_internal/constants/overlayClass";

// class는 문자열 그대로 적는다. Tailwind가 빌드 결과를 스캔한다.

/** 칸을 누르지 않고 group 빈 곳을 눌러도 React Aria가 가까운 칸으로 포커스를 옮긴다. */
export const groupClass = "cursor-text tabular-nums";

/**
 * 고른 칸은 primary로 채운다. 칸이 비면 자리표시(`yyyy` 등)를 흐린 글자로 보인다.
 * 좌우 padding이 두 자리 칸도 24px를 넘게 해야 min-w가 여백을 더하지 않아 칸 사이 간격이 같다.
 */
export const segmentClass =
  "inline-flex min-h-6 min-w-6 items-center justify-center rounded-sm px-1 outline-none data-placeholder:text-muted focus:bg-primary-solid focus:text-on-solid in-data-disabled:text-disabled forced-colors:focus:bg-[Highlight] forced-colors:focus:text-[HighlightText]";

export const separatorClass = "px-px text-muted in-data-disabled:text-disabled";

/** 달력 버튼은 입력 끝에서 4px 안쪽에 붙는다. 음수 margin이 size별 padding을 상쇄한다. */
export const calendarButtonClass: Record<InputSize, string> = {
  sm: "ms-auto -me-1.5",
  md: "ms-auto -me-2",
  lg: "ms-auto -me-3",
};

/** 입력 size보다 한 단계 작은 IconButton. */
export const calendarButtonSize: Record<InputSize, "xs" | "sm" | "md"> = {
  sm: "xs",
  md: "sm",
  lg: "md",
};

export const popoverClass: string = `isolate z-popover p-3 outline-none ${overlaySurfaceClass} ${popoverMotionClass}`;
