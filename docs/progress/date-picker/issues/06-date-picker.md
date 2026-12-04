# 06. DatePicker 만들기(세그먼트 입력 + Popover 달력 + 폼 제출)

Status: ready-for-agent
Type: task
Blocked by: 03, 04, 05

## 문제

날짜 하나를 고르는 공개 Component `DatePicker`를 만든다. 연·월·일 세그먼트로 치거나 달력 버튼으로 Popover 달력(05)을 열어 고른다. 값은 ISO 문자열 `"YYYY-MM-DD"`이고 폼에 같은 모양으로 제출된다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)).

## 범위

- **공개 API(ADR 0045):** `value`(`string | null`)·`defaultValue`·`onValueChange(value: string | null)`·`onOpenChange`·`name`·`form`·`size`(`InputSize`, 기본 `md`)·`invalid`·`disabled`·`readOnly`·`required`·`min`·`max`·`isDateUnavailable(date: string)`·`locale`(기본 `"ko-KR"`)·`format`(기본 `"yyyy-MM-dd"`). 나머지 props와 `ref`는 루트 group `<div>`.
  - `onValueChange`는 세 칸이 모두 찬 뒤 부른다. 모두 지우면 `null`.
  - 형식이 틀린 `value`·`defaultValue`·`min`·`max`는 빈 값으로 보고 개발 모드 경고(05의 `isoDate`).
  - `DatePickerOwnProps`와 JSDoc `Tide props:` 목록(ADR 0031), `src/index.ts`에 이름별 재수출, GLOSSARY 공개 계약과 맞춘다.
- **`format`:**
  - 토큰 `yyyy`·`MM`·`dd`를 하나씩(대소문자 구분, 월은 `MM`), 사이 글자는 구분자. 토큰 누락·중복·모르는 토큰이면 개발 모드 경고 후 기본값. 파싱은 `libs/`의 순수 함수로 두고 옆에 테스트.
  - React Aria 세그먼트 중 `literal`은 버리고 `year`·`month`·`day`를 `format` 순서로 그린다. 구분자는 Tide가 넣고 스크린리더에는 숨긴다(`aria-hidden`).
  - `useDateFieldState`에 `shouldForceLeadingZeros: true`. 빈 칸 자리표시는 토큰 그대로(`yyyy`·`MM`·`dd`).
- **locale:** `locale` prop만 둔다(전역 provider 없음). 안에서 `I18nProvider`로 감싸므로 앱 바깥 `I18nProvider`는 닿지 않는다. 달력 제목·요일·주 시작과 스크린리더 문구만 바뀌고 입력 칸 순서는 바뀌지 않는다.
- **파일(구조 규칙 7·7-1):** `DatePicker/DatePicker.tsx`(`useDatePickerState` + `useDatePicker`, group·버튼·숨은 input 조립), `components/DateSegments.tsx`(`useDateFieldState` + `useDateField`), `components/DateSegment.tsx`(`useDateSegment`), `components/DatePickerPopover.tsx`(`useOverlayPresence` + `OverlayPortal`), `components/DatePickerPopoverInner.tsx`(`useOverlayTheme` + `usePopoverOverlay` + `useDialog`, 숨은 `DismissButton` 둘). 200줄·Component 하나 규칙을 지킨다.
- **연결:**
  - 입력 칸 모양은 04의 group class + `inputSizeClass`. 달력 버튼은 group 안의 IconButton(`CalendarIcon`).
  - Popover 기준은 group 요소, `bottom start`, 4px, 모달 기본, `popoverMotionClass`. 고르면 닫고 포커스는 달력 버튼으로 돌아온다.
  - Field: 04가 만든 연결로 Field context에 「group 입력」임을 알리고, `labelId`를 `aria-labelledby`로 쓴다. `group`을 주지 않아도 된다. 설명·오류·`invalid`·`disabled`·`required`는 `useFieldControl` 우선순위대로.
  - 폼: `useDateField`의 숨은 input(`name`·`form`), `validationBehavior: "native"`로 `required`면 빈 값 제출을 막는다.
- 지우기 버튼, 연·월 빠른 이동, `firstDayOfWeek`, `open`/`defaultOpen` 제어, 작은 화면 Dialog 전환은 만들지 않는다.
- **smoke-next:** 서버 컴포넌트 page에 DatePicker를 prerender해 `"use client"` 경계와 서버·브라우저 첫 화면이 같은지 본다.

## 완료 조건

- 테스트(`DatePicker.test.tsx`, `docs/agents/testing.md`를 따른다. 키 입력은 나누고, 여닫기 직후 스타일은 `captureWhen`·`captureExit`):
  - 세그먼트: 숫자 입력·↑↓ 증감·칸이 차면 다음 칸으로, Backspace로 지우면 `null`
  - `format`: 기본·`yyyy.MM.dd`·`dd.MM.yyyy`·소문자 `mm` 같은 잘못된 토큰 순서와 구분자, 0 채움, 빈 칸 자리표시, 잘못된 format 경고와 기본값, `locale="en-US"`여도 칸 순서가 `format`대로인지
  - **미확인 항목 확인:** 세그먼트를 locale과 다른 순서로 그릴 때 ←→ 이동이 DOM 순서를 따르는지, 각 칸이 연·월·일 이름(`년`·`월`·`일`)으로 읽히는지(접근 가능한 이름 확인). 결과를 Comments와 ADR 0045 「남은 위험」에 적는다
  - 달력 버튼으로 열기, 포커스가 고른 날(없으면 기준일)에 오는지, Enter로 고르면 닫히고 값·포커스가 맞는지, Esc
  - 제어·비제어, `onValueChange`·`onOpenChange` 호출 횟수
  - 폼: `FormData`에 `"2026-12-04"`, `required` 빈 값 제출 막힘, `form` 속성, 폼 reset
  - Field: `group` 없이 `<Field label>` 안에 넣어도 label이 group의 이름이 되는지(04의 연결 사용), 설명·오류 연결, `invalid`·`disabled`·`readOnly`, `size` 세 단계
  - 한글 IME: `test/commands`의 `imeCompose`로 세그먼트에 조합 입력을 보내 값이 깨지지 않는지(결과만 기록해도 됨)
- `test/ownProps.test.ts`·공개 export 목록 테스트 통과
- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과
- smoke-next `next build` 통과
- changeset 필요: components `minor`급(공개 Component 추가, `@internationalized/date` 의존 추가). bump 단계는 기존 관례를 따른다

## Comments
