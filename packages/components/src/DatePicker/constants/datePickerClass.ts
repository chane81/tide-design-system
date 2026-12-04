import type { InputSize } from "../../_internal/constants/inputClass";
import { overlaySurfaceClass, popoverMotionClass } from "../../_internal/constants/overlayClass";

// class는 문자열 그대로 적는다. Tailwind가 빌드 결과를 스캔한다.

/** 칸을 누르지 않고 group 빈 곳을 눌러도 React Aria가 가까운 칸으로 포커스를 옮긴다. */
export const groupClass = "cursor-text tabular-nums";

/**
 * 고른 칸은 옅은 primary 바탕에 글자색을 그대로 둔다. 칸이 비면 자리표시(`yyyy` 등)를 흐린 글자로 보인다.
 * 자리표시 글자는 숫자와 폭이 달라, 값이 있을 때의 좌우 여백을 padding으로 준다.
 */
export const segmentClass =
  "inline-flex min-h-6 min-w-6 items-center justify-center rounded-sm outline-none data-placeholder:px-[calc((var(--spacing)*6-2ch)/2)] data-placeholder:text-muted focus:bg-primary-subtle in-data-disabled:text-disabled forced-colors:focus:bg-[Highlight] forced-colors:focus:text-[HighlightText]";

/**
 * 포커스된 칸의 깜빡이는 커서. React Aria가 선택을 칸 앞에 붙이고 caret을 숨기므로 직접 그린다.
 * 값 끝(비었으면 자리표시 앞)에 두고, 폭을 음수 margin으로 상쇄해 글자 위치를 바꾸지 않는다.
 */
export const segmentCaretClass =
  "focus:after:-me-px focus:after:h-[1.2em] focus:after:w-px focus:after:bg-current focus:motion-safe:after:animate-caret-blink data-placeholder:focus:after:order-first forced-colors:focus:after:bg-[HighlightText]";

/** 두 자리 칸이 24px 안에 남기는 여백을 연도 칸도 같게 둔다. 숫자 폭은 group의 `tabular-nums`로 `1ch`와 같다. */
export const yearSegmentClass = "min-w-[calc(var(--spacing)*6+2ch)] data-placeholder:min-w-6";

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
