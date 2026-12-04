/** 연도·월 화면 grid의 칸 하나 */
export interface CalendarPickerItem {
  /** 연도 화면은 해, 월 화면은 `monthKey` 값 */
  key: number;
  label: string;
  /** 10년 묶음 밖 앞뒤 해. 흐리게 보이지만 고를 수 있다. */
  isOutside: boolean;
  isDisabled: boolean;
  isSelected: boolean;
}
