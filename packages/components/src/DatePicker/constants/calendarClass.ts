// class는 문자열 그대로 적는다. Tailwind가 빌드 결과를 스캔한다.
// 달력 글자 크기는 DatePicker `size`와 무관하게 고정한다(ADR 0045).

export const calendarClass = "flex w-max flex-col gap-2 text-default";

export const calendarHeaderClass = "flex items-center justify-between gap-2";

export const calendarTitleClass = "text-label-md text-default";

/** 날짜 화면 제목. 연·월 버튼을 나란히 둔다. */
export const calendarTitleButtonsClass = "flex items-center text-label-md text-default";

/** 제목의 연·월 버튼. 보이는 글자가 제목 그대로라 옆 여백을 줄인다. */
export const calendarTitleButtonClass = "px-1.5";

export const calendarGridClass = "border-collapse";

export const calendarWeekdayClass = "size-9 p-0 text-center text-label-sm font-normal text-muted";

// 칸 피치는 요일 머리(36px)와 같게 두고, 날짜 버튼을 줄인 만큼 칸 사이에 4px 틈이 생긴다.
export const calendarCellClass = "p-0.5 text-center";

// 고른 칸 채움·hover·포커스·forced-colors는 날짜 칸과 연도·월 칸이 같다.
const calendarItemStateClass = [
  "cursor-pointer rounded-md outline-none select-none transition-colors",
  "focus-visible:focus-ring",
  "hover:not-data-selected:not-data-disabled:not-data-unavailable:bg-hover",
  "data-selected:bg-primary-solid data-selected:text-on-solid data-selected:hover:bg-primary-solid-hover",
  "data-selected:focus-visible:inset-ring-2 data-selected:focus-visible:inset-ring-(color:--tide-bg-canvas)",
  "data-disabled:cursor-not-allowed data-disabled:text-disabled data-disabled:line-through",
  "forced-colors:data-selected:forced-color-adjust-none forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText]",
].join(" ");

/**
 * 날짜 버튼. 상태는 boolean `data-*`로 받고 `not-data-*`로 서로 빼 CSS 순서에 기대지 않는다.
 * 색만으로 구분하지 않게 오늘은 굵기+점, 고른 날은 채움, 막힌 날은 취소선을 함께 쓴다.
 */
export const calendarDayClass = [
  "relative mx-auto flex size-8 items-center justify-center text-body-sm tabular-nums",
  calendarItemStateClass,
  "data-today:font-semibold data-today:after:absolute data-today:after:bottom-1 data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current",
  "data-unavailable:cursor-not-allowed data-unavailable:text-muted data-unavailable:line-through",
  // forced-colors는 배경을 지우므로 고른 날 채움과 오늘 점을 시스템 색으로 다시 칠한다.
  "forced-colors:after:forced-color-adjust-none",
].join(" ");

/** 연도·월 화면 grid. 날짜 화면(요일 칸 7개)과 같은 폭에 3열로 나눈다. */
export const calendarPickerGridClass = "w-63 table-fixed border-collapse";

/** 연도·월 칸. 10년 묶음 밖 앞뒤 해(`data-outside`)는 흐린 글자다. */
export const calendarPickerItemClass = [
  "flex h-12 w-full items-center justify-center text-body-sm tabular-nums",
  calendarItemStateClass,
  "data-outside:not-data-selected:not-data-disabled:text-muted",
].join(" ");
