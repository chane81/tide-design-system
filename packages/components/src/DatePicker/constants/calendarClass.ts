// class는 문자열 그대로 적는다. Tailwind가 빌드 결과를 스캔한다.
// 달력 글자 크기는 DatePicker `size`와 무관하게 고정한다(ADR 0045).

export const calendarClass = "flex w-max flex-col gap-2 text-default";

export const calendarHeaderClass = "flex items-center justify-between gap-2";

export const calendarTitleClass = "text-label-md text-default";

export const calendarGridClass = "border-collapse";

export const calendarWeekdayClass = "size-9 p-0 text-center text-label-sm font-normal text-muted";

// 칸 피치는 요일 머리(36px)와 같게 두고, 날짜 버튼을 줄인 만큼 칸 사이에 4px 틈이 생긴다.
export const calendarCellClass = "p-0.5 text-center";

/**
 * 날짜 버튼. 상태는 boolean `data-*`로 받고 `not-data-*`로 서로 빼 CSS 순서에 기대지 않는다.
 * 색만으로 구분하지 않게 오늘은 굵기+점, 고른 날은 채움, 막힌 날은 취소선을 함께 쓴다.
 */
export const calendarDayClass = [
  "relative mx-auto flex size-8 cursor-pointer items-center justify-center rounded-md text-body-sm tabular-nums outline-none select-none transition-colors",
  "focus-visible:focus-ring",
  "hover:not-data-selected:not-data-disabled:not-data-unavailable:bg-hover",
  "data-selected:bg-primary-solid data-selected:text-on-solid data-selected:hover:bg-primary-solid-hover",
  "data-selected:focus-visible:inset-ring-2 data-selected:focus-visible:inset-ring-(color:--tide-bg-canvas)",
  "data-today:font-semibold data-today:after:absolute data-today:after:bottom-1 data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current",
  "data-unavailable:cursor-not-allowed data-unavailable:text-muted data-unavailable:line-through",
  "data-disabled:cursor-not-allowed data-disabled:text-disabled data-disabled:line-through",
  // forced-colors는 배경을 지우므로 고른 날 채움과 오늘 점을 시스템 색으로 다시 칠한다.
  "forced-colors:data-selected:forced-color-adjust-none forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:after:forced-color-adjust-none",
].join(" ");
