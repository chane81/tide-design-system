# 05. DatePicker 내부 달력(Calendar) 만들기

Status: resolved
Type: task
Blocked by: -

## 문제

DatePicker의 Popover 안에 들어갈 달력이 필요하다. 달력 grid 키보드·포커스·스크린리더 문구는 React Aria가 맡고 마크업·스타일은 Tide가 쓴다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md), ADR 0004). 달력은 비공개이며 이 티켓에서는 DatePicker에 붙이지 않는다.

## 범위

- **의존성:** `@internationalized/date`를 catalog(`^3.12.4`)와 components `dependencies`(`"catalog:"`)에 더한다. `packages/components/vitest.config.ts`·`apps/docs/.storybook/main.ts`의 `optimizeDeps.include`에도 더한다.
- **파일(구조 규칙 7·7-1):**
  - `DatePicker/components/Calendar.tsx`: `useCalendarState`(`createCalendar: () => new GregorianCalendar()`) + `useCalendar`. 머리(제목 `2026년 12월`, 이전·다음 달 IconButton)와 grid를 조립한다.
  - `DatePicker/components/CalendarGrid.tsx`: `useCalendarGrid`, `<table>`·요일 머리.
  - `DatePicker/components/CalendarCell.tsx`: `useCalendarCell`, `<td>` 안 날짜 버튼.
  - `DatePicker/libs/isoDate.ts`: ISO 문자열 ↔ `CalendarDate`. 형식이 틀리면 `null` + 개발 모드 경고 한 번(ADR 0045 기본안). 옆에 `isoDate.test.ts`.
  - class는 `DatePicker/constants/`에 둔다.
- **달력 props(내부):** 값(ISO 문자열), `min`·`max`, `isDateUnavailable(date: string)`, 기준일(빈 값일 때 처음 포커스할 날). 값 변환은 `isoDate`가 한다.
- **표시:** 오늘·고른 날·막힌 날·바깥 달 날짜를 색만으로 구분하지 않는다(오늘은 점이나 굵기, 막힌 날은 취소선). 글자 크기는 `size`와 무관하게 고정한다. 아이콘은 `@tide-design/icons`의 `ChevronLeftIcon`·`ChevronRightIcon`.
- **키보드:** React Aria 기본을 따른다. ←→ 하루, ↑↓ 한 주, PageUp/PageDown 달, Shift+PageUp/PageDown 해, Home/End는 그 달의 첫날·마지막 날(티켓 03 결정).
- 연·월 빠른 이동, `firstDayOfWeek` prop은 만들지 않는다.
- 모든 hook 사용 파일 머리에 `"use client"`.

## 완료 조건

- 테스트(`Calendar.test.tsx`, `I18nProvider locale="ko-KR"`로 감싼다. 오늘 날짜에 기대지 않는다):
  - 제목·요일(`일`~`토`)·일요일 시작, `ko-KR-u-fw-mon`이면 월요일 시작
  - 화살표·PageUp/PageDown·Shift+PageUp/PageDown·Home/End로 포커스가 옮겨지고 달이 바뀌는지
  - Enter로 고르면 값(ISO 문자열)이 바뀌는지, `min`·`max` 밖과 `isDateUnavailable` 날짜는 고를 수 없는지
  - 「오늘 표시」만 `vi.setSystemTime`으로 시계를 고정한다(`vi.useFakeTimers`는 쓰지 않음, `docs/agents/testing.md`)
  - `isoDate`: 정상 값, `"2026-12-4"`·빈 문자열·없는 날짜(`2026-02-30`)
- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과
- smoke-next `next build` 통과
- changeset: 공개 API가 바뀌지 않으므로 empty changeset(의존성 추가는 06의 changeset에 함께 적는다)

## Comments

### 2026-12-04 구현

- `@internationalized/date` 3.12.4를 catalog·components `dependencies`·browser 테스트와 문서 앱 `optimizeDeps`에 더했다.
- `DatePicker/components/{Calendar,CalendarGrid,CalendarCell}.tsx`, `libs/isoDate.ts`(`parseIsoDate`·`toIsoDate`), `constants/calendarClass.ts`를 만들었다. 달력 props는 `value`·`onValueChange`·`min`·`max`·`isDateUnavailable`·`referenceDate`(빈 값일 때 처음 포커스할 날)·`autoFocus`다.
- 이전·다음 달은 `useButton`으로 react-aria 버튼 props를 `IconButton`(ghost·neutral·sm)에 옮겼다. 제목은 `<h2>`다.
- 표시: 오늘은 굵기+점, 고른 날은 primary solid 채움, 막힌 날(min·max 밖, `isDateUnavailable`)은 취소선. 앞뒤 달 날짜는 숨긴다(`hidden`). forced-colors에서는 고른 날을 `Highlight`로 칠한다.
- 빈 문자열은 경고 없이 빈 값으로 본다. 형식이 틀리거나 없는 날짜는 값마다 한 번 `console.warn`(production 제외).
- 확인하지 못한 것: 실제 스크린리더 낭독, forced-colors에서 오늘 점·고른 날의 눈 확인(테스트는 통과), 다크 Theme 대비. DatePicker에 붙이지 않아 배포 번들 크기는 변하지 않았다(측정은 06에서).
