# 06. DatePicker 만들기(세그먼트 입력 + Popover 달력 + 폼 제출)

Status: resolved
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

### 2026-12-04 구현

- **파일:** `DatePicker.tsx`는 공개 props와 `I18nProvider`만 갖고, `useDatePickerState`+`useDatePicker` 조립은 `components/DatePickerGroup.tsx`로 옮겼다. `useDatePicker`가 버튼 이름(「달력」)·선택 날짜 설명을 `useLocale()`로 만들어 provider 안쪽에서 불러야 하고, 파일 하나에 Component 하나(규칙 7-1)를 지키기 위해서다. 나머지는 범위대로 `DateSegments`·`DateSegment`·`DatePickerPopover`·`DatePickerPopoverInner`, `libs/dateFormat.ts`(+테스트), `constants/{dateFormat,datePickerClass}.ts`.
- **값:** 같은 문자열이면 같은 `CalendarDate`를 넘기도록 `useMemo`로 묶었다. 새 객체가 오면 React Aria가 입력 중인 칸을 값으로 되돌린다. `onValueChange`는 세 칸이 찰 때마다 부른다(일 칸에 `2`를 치면 `…-02`, 이어 `5`를 치면 `…-25`로 한 번 더).
- **`invalid`:** Field·`invalid` 오류는 React Aria 검증에 넘기지 않고 group `data-invalid`와 칸 `aria-invalid`로만 보인다(Combobox와 같다). 넘기면 native 검증이 값이 있어도 폼 제출을 막는다(티켓 07 스토리 테스트에서 드러나 07 브랜치에서 고쳤다). 범위 밖 같은 React Aria 자체 오류는 포커스가 칸을 떠날 때 보인다.
- **label 클릭(티켓 04 질문):** 구현했다. `registerGroupInput(onLabelClick)`·`useFieldGroupControl(props, onLabelClick)`으로 Field의 `<span>` label을 누르면 첫 칸(`[data-segment]`)으로 포커스한다. `<label for>`와 같은 기대이고, React Aria 자체 label(`useDatePicker` `labelProps.onClick` → `focusFirst`)도 같은 동작이다. disabled면 칸에 tabindex가 없어 아무 일도 없다.
- **NODE_ENV(티켓 05 질문):** 경고를 `libs/warnOnce.ts`로 모았다. `process.env.NODE_ENV`를 `try`로 읽어 번들러가 값으로 바꾸는 식은 그대로 두고, 번들러 없이 `process`가 없으면 배포로 보고 조용히 지나간다. 앱이 Node 타입 없이 타입 검사해도 되게 `process` 모양을 파일 안에서 선언했다(`test/ownProps.test.ts`가 `types: []`로 검사해 드러났다).
- **미확인 항목 확인:** `dd.MM.yyyy`+`en-US`에서도 ←→가 DOM 순서(일→월→년→달력 버튼)로 움직인다(LTR에서 `useDatePickerGroup`이 FocusScope `focusNext`를 쓴다). 각 칸 이름은 `일, 생일`처럼 locale 칸 이름 + Field label이다. `renderToString`+`hydrateRoot` 테스트로 서버·브라우저 첫 화면이 같고 recoverable error가 없음을 확인했다. ADR 0045 「남은 위험」에 적었다.
- **한글 IME:** `imeCompose(["ㄱ","가"], "가")`를 일 칸에 보내도 값·숨은 input이 바뀌지 않았다.
- **smoke-next:** 서버 컴포넌트 page에 `format="dd.MM.yyyy"` DatePicker를 넣고 prerender HTML의 칸 순서·이름·숨은 구분자·숨은 input 값과 DatePicker 파일들의 `"use client"`를 검사한다.
- **번들(min+gzip):** dist를 Vite 8.3.6 lib 모드(ES, minify, React 제외)로 묶어 쟀다. DatePicker만 360.4KB / 90.8KB. Combobox·Select·Popover·Field·IconButton 묶음 311.7KB / 75.7KB, 여기에 DatePicker를 더하면 495.7KB / 121.6KB로 **증가분 약 45.9KB(gzip)**. 리서치 추정(43.6KB, Tide 코드 제외)과 맞는다.
- 검증: `pnpm turbo run typecheck test build smoke --affected`(15 task, docs 스토리 테스트·smoke `next build` 포함), `pnpm lint`, `pnpm format:check` 통과.
- 확인하지 못한 것: 실제 스크린리더 낭독, 실제 한글 입력기, iOS에서 칸이 `textbox`가 되는 경우, RTL locale의 화살표 이동, 다크 Theme에서 칸 포커스 채움 대비(대비 검사 목록에 DatePicker 쌍을 따로 더하지 않았다. 쓰는 Token 쌍은 달력의 고른 날과 같은 `primary-solid`/`on-solid`다), smoke 앱을 브라우저로 열어 본 hydration.
