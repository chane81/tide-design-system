# 08. DateRangePicker(2차)

Status: needs-triage
Type: task
Blocked by: 07

## 문제

조회 화면처럼 시작·끝 날짜를 함께 고르는 입력이 필요하다. 2026-12-04 사용자 결정으로 2차에 만들며, 지금은 티켓만 둔다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)).

## 범위(초안)

- `useDateRangePickerState`·`useDateRangePicker`·`useRangeCalendarState`·`useRangeCalendar`. 값은 `{ start: string; end: string } | null`처럼 ISO 문자열 둘, 폼은 `startName`·`endName` 형태.
- 세그먼트 두 묶음(시작·끝)에 DatePicker의 `format`·`locale`을 그대로 쓴다.
- 달력이 DatePicker와 RangeCalendar 두 곳에서 쓰이면 공통 조각을 `_internal/components/`로 올린다(구조 규칙 3).

## 정할 것(진행 전 사용자 확인)

- 두 달을 나란히 보일지(작은 화면 처리 포함)
- 시작·끝·사이 날짜 표시와 스크린리더 안내 문구
- 끝이 시작보다 앞일 때 처리(바꿔 넣기 / 오류)
- 값 모양과 prop 이름(`startName`·`endName` 등)
- 프리셋(오늘·지난 7일)을 함께 할지(1차 범위 밖으로 정해져 있음)

## 완료 조건

- 위 항목을 정한 뒤 범위를 확정하고 `ready-for-agent`로 바꾼다. 크면 RangeCalendar·DateRangePicker·문서로 나눈다.
- 구현 티켓의 완료 조건은 06·07과 같다(테스트, `pnpm turbo run typecheck test build smoke --affected`, lint·format:check, smoke-next `next build`, changeset).

## Comments
