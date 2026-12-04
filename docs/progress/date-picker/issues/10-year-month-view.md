# 10. 달력 연도·월 화면

Status: resolved
Type: task
Blocked by: 09

## 문제

달력에서 먼 해·달로 가려면 이전·다음 달 버튼이나 PageUp/PageDown을 여러 번 눌러야 한다. 사용자 결정(2026-12-04)으로 날짜 화면 제목의 연도·월을 눌러 연도 화면·월 화면에서 바로 옮기게 한다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)).

## 범위

- 제목 `2026년 12월`의 연도·월을 각각 버튼으로. 연도 → 연도 화면, 월 → 월 화면.
- 연도 화면: 머리 `«  2020-2029  »`(«»는 10년 이동), 3열 4줄에 묶음 밖 앞뒤 해(2019·2030)를 흐리게 더한다. 고른 해는 날짜 칸 고른 날처럼 채운다.
- 월 화면: 머리 `«  2026년  »`(«»는 한 해 이동), 3열 4줄 `1월`~`12월`(locale 월 이름).
- 해 고르기 → 월 화면, 달 고르기 → 그 달의 날짜 화면. 값이 있으면 고른 해·달을 값에 바로 반영하고(말일 줄임, `min`·`max` 경계 맞춤, 막힌 날이면 값 유지), 값이 없으면 보이는 달만 옮긴다.
- `min`·`max` 밖 해·달은 막는다. 묶음 밖 앞뒤 해는 고를 수 있다.
- 키보드(방향키·Enter·Space·Esc), 화면이 바뀔 때 포커스, 칸 포커스로 열린 non-modal 상태에서 마우스 사용.
- 접근성: grid 역할·이름, `aria-selected`·`aria-disabled`, 화면 전환 알림. 칸 24px 이상, 칸 사이 틈.
- 테스트, docs 스토리 play, MDX, ADR 0045, changeset.

## 완료 조건

- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과

## Comments

### 2026-12-04 구현

- 전환 규칙: 해를 고르면 월 화면으로 간다. 참고로 받은 한 디자인 시스템의 날짜 picker 소스를 보니 패널이 「10년 묶음 → 해 → 월 → 날짜」 순서로 하나씩 내려갔다. 그 순서를 따르되 100년 단위 화면은 두지 않아, 연도 화면 제목은 누르는 곳이 아니다. 월 화면 제목(해)은 연도 화면으로 간다.
- React Aria: react-aria 3.53.1의 `useCalendarYearPicker`·`useCalendarMonthPicker`는 Select에 넣을 목록(포커스 해 앞뒤 20년, 10년 묶음 정렬 없음)과 `onChange`만 준다. grid 키보드·포커스가 없어 쓰지 않고 APG grid 패턴으로 직접 만들었다. 값 쪽은 `CalendarState.setFocusedDate`(범위 안으로 맞춤)와 `setFocused(true)`(날짜 화면으로 돌아가면 포커스 날 칸이 포커스를 가져감)만 쓴다.
- 파일: `components/CalendarTitle.tsx`(제목 연·월 버튼, `formatToParts`로 locale 순서), `CalendarNavButton.tsx`(이전·다음, 기존 머리 버튼을 뺌), `CalendarYearView.tsx`·`CalendarMonthView.tsx`, `CalendarPickerGrid.tsx`·`CalendarPickerCell.tsx`, `libs/calendarPicker.ts`(키 계산·제목 조각, 테스트 포함), `constants/calendarPicker.ts`, `types.ts`(`CalendarPickerItem`). 칸 상태 class는 날짜 칸과 같은 조각(`calendarItemStateClass`)을 나눠 쓴다.
- 키: 연도 칸은 해 숫자, 월 칸은 `해*12+(월-1)`이라 ±1·±3이 이웃 칸이다. ↑↓·←→가 묶음을 넘으면 묶음이 바뀐다(날짜 grid가 달을 넘는 것과 같다). 묶음 밖 흐린 해에 포커스를 맞춰도 묶음을 바꾸지 않는다. 바꾸면 누르는 중에 칸이 움직여 click이 다른 칸에 떨어진다.
- 알림: 화면이 바뀌면 포커스가 grid 칸으로 가 grid 이름을 읽는다. «»로 옮기면 포커스가 버튼에 남으므로 제목 `aria-live="polite"`로 알린다.
- 문구: 버튼·grid 이름은 한국어 고정이다(다른 Component 기본 문구와 같다). `Intl.DisplayNames`의 `dateTimeField`는 「년」이라 쓰지 않았다.
- 고친 기존 문제: 칸 포커스로 연 뒤 달력 안 버튼(이전 달 등)으로 포커스가 옮겨 간 채 바깥을 누르면, reduced motion에서 닫혔다가 칸으로 돌아온 포커스로 다시 열렸다. 퇴장 전환이 없으면 Popover가 닫는 commit에서 빠져 `useOpenOnFocus`가 activeElement로 「Popover 안에서 닫혔다」를 알 수 없었다. `focusin`으로 Popover 안 포커스를 따로 기억한다. 연도·월 화면은 마우스로도 포커스를 Popover 안으로 옮기므로 이 경로가 흔해진다. 회귀 테스트를 더했다.
- 테스트: Calendar 13개(제목 버튼, en-US 순서, 연도 화면 모양·흐림·고름, 크기·틈·폭, «», 해 → 월 → 날짜·값 유지, 월 버튼·제목 해 버튼, 흐린 해 고르기, min·max, 키보드, Esc, 값 바뀜), DatePicker 3개(Esc가 닫지 않음, 칸 포커스 열림에서 마우스로 해·달·날짜 고르고 다시 치기, 연도·월 화면에서 바깥 누르기), 위 회귀 1개, `libs/calendarPicker` 단위 테스트. forced-colors에서는 흐린 해 글자색 비교를 빼고(CanvasText) 제목이 묶음을 알린다.
- 문서: 스토리 「연도·월 화면」(play로 연도 화면을 열어 axe 검사), MDX 「연도·월 바로 옮기기」 절·키보드 표·접근성 항목.
- 확인하지 못한 것: 실제 스크린리더 낭독, 모바일 터치, 오늘이 든 해·달 표시(날짜 칸의 오늘 점에 해당하는 표시는 두지 않았다).

### 2026-12-04 연도·월 고르기를 값에 반영

- 사용자 요청: 월을 고르면 입력 칸에 반영하고 연도도 같게. 값 `2020-03-12`에서 6월 → `2020-06-12`, 2024년 → `2024-03-12`. 처음 구현의 「보이는 달만 옮기고 값은 날짜를 고를 때만 바뀐다」를 바꾼다.
- 규칙(ADR 0045 「연도·월 화면」): 해·달만 바꾸고 일은 유지, 그 달에 없으면 끝날로 줄임(`CalendarDate.set`, 3.12.4에서 확인). `min`·`max` 밖이면 경계 날로 맞춤. `isDateUnavailable`로 막힌 날이면 값은 그대로, 화면만 이동. 값이 없으면 값을 만들지 않음. readOnly·disabled면 바꾸지 않음. 화면 흐름과 달력이 열려 있는 것은 그대로.
- 구현: `libs/calendarPicker.ts`의 `shiftYearMonth`가 바꿀 날을 구한다. Calendar는 새 `onPickerValueChange`(없으면 `onValueChange`)로 알리고 포커스 날을 옮긴다. DatePicker는 이 경로에서 `setDateValue`(달력을 닫음) 대신 `setValue` + `commitValidation`을 쓴다. 연도·월 화면이 바꾼 값은 날짜 화면으로 되돌리는 규칙에서 뺀다.
- 테스트: Calendar(달·해 반영, 말일, min·max 경계, 막힌 날, 값 없음, readOnly, `onPickerValueChange`), DatePicker(칸 반영과 달력 열림, 말일·경계, 막힌 날, 제어 모드), `shiftYearMonth` 단위 테스트. 기존 「값 유지」 테스트는 새 동작으로 고쳤다.
- 스토리 「연도·월 화면」 play는 월·연도를 골라 칸이 바뀌는 것을 본 뒤 연도 화면을 열어 axe 검사한다.
