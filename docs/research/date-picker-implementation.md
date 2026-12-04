# DatePicker 기술 구현 리서치

질문: Tide에 DatePicker를 더하려면 어떤 기술 경로가 맞는가? 값 타입, 의존성, Tide 내부 모듈과의 연결, 파일 구조, 테스트 방법은 어떻게 되는가?

확인 날짜: 2026-12-04. 조사와 측정만 했고 소스·`package.json`·lockfile은 바꾸지 않았다. 외부 UX 레퍼런스는 [date-picker.md](date-picker.md)가 맡는다.

## 1. 요약

- **권고: React Aria hooks 경로(`useDatePicker` + `useDateField`·`useDateSegment` + `useCalendar`·`useCalendarGrid`·`useCalendarCell`)로 만든다.** 확신 높음.
  - 설치된 react-aria 3.53.1·react-stately 3.51.0에 필요한 hook이 모두 루트 entry에서 export된다. 새 외부 Component 라이브러리가 필요 없어 ADR 0004의 「외부 라이브러리를 먼저 묻는다」 조건에 걸리지 않는다.
  - 마크업·스타일은 Tide가 쓰고, 세그먼트 키보드·달력 grid 키보드·한국어 스크린리더 문구는 React Aria가 맡는다.
- **값 타입 권고: 공개 API는 ISO 날짜 문자열(`"2026-12-04"`)로 한다.** 확신 중간(사용자 결정 항목).
  - `CalendarDate`는 내부에서만 쓴다. 숨은 input이 제출하는 값(`CalendarDate.toString()`)과 같은 모양이라 폼·JSON·폼 라이브러리와 그대로 맞는다.
  - `Date`는 타임존 함정 때문에 권하지 않는다(4.2절에서 실측).
- **의존성: `@internationalized/date`(3.12.4)를 components `dependencies`에 직접 더해야 한다.** react-aria가 이 패키지에 의존하지만 `parseDate`·`GregorianCalendar` 같은 값을 다시 내보내지 않는다. pnpm은 선언하지 않은 패키지를 import하지 못하게 한다. 문자열 API면 peer로 둘 필요는 없다.
- **크기: Tide가 이미 쓰는 React Aria hook 위에 약 43.6KB(min+gzip)가 더해진다.** 달력·세그먼트 번역 문자열(30여 개 언어)이 큰 몫이다. 앱은 `@react-aria/optimize-locales-plugin`으로 줄일 수 있다.
- **대안:** react-day-picker 10.0.2는 더 작지만(24.8KB, date-fns 포함) 달력만 있고 세그먼트 입력이 없으며, DOM 구조를 라이브러리가 정한다(ADR 0004와 어긋남). 직접 구현은 접근성 위험이 가장 크다.

## 2. 설치 버전과 근거

| 패키지                              | 버전          | 확인 방법                                                                             |
| ----------------------------------- | ------------- | ------------------------------------------------------------------------------------- |
| react-aria                          | 3.53.1        | `pnpm-workspace.yaml` catalog `^3.53.1`, `node_modules/.pnpm` 설치본                  |
| react-stately                       | 3.51.0        | catalog `^3.51.0`, 설치본(react-aria가 정확히 `3.51.0`에 의존)                        |
| @internationalized/date             | 3.12.4        | react-aria `dependencies` `^3.12.4`로 설치됨. Tide는 선언하지 않음. npm 최신도 3.12.4 |
| @react-types/shared                 | 3.37.0        | react-aria 의존. `InputDOMProps`(`name`, `form`) 확인                                 |
| vite / vitest                       | 8.3.6 / 5.1.0 | catalog, 설치본                                                                       |
| react-day-picker(비교용)            | 10.0.2        | npm 레지스트리(2026-09-30 갱신). 의존: `date-fns ^4.1.0`, `@date-fns/tz ^1.4.1`       |
| @react-aria/optimize-locales-plugin | 2.1.1         | npm 레지스트리. Tide에 설치되지 않음                                                  |

근거 자료:

- 설치본 타입 선언: `react-aria/dist/types/exports/index.d.ts`, `src/datepicker/*.d.ts`, `src/calendar/*.d.ts`, `react-stately/dist/types/src/{datepicker,calendar}/*.d.ts`
- 설치본 구현: `react-aria/dist/private/datepicker/{useDateField,useDateSegment,useDatePicker}.mjs`, `calendar/useCalendarGrid.mjs`, `i18n/useDefaultLocale.mjs`, `intl/{calendar,datepicker}/ko-KR.mjs`
- context7 `/websites/react-aria_adobe`(3.53.1 판이 색인되지 않아 현재 문서가 왔다. 설치본 타입과 대조해 맞는 것만 썼다), `/gpbl/react-day-picker`(v9.14.0 문서)
- 실측: Node로 `@internationalized/date` 3.12.4 실행, Vite 8.3.6으로 번들 크기 측정(4.1절)

## 3. React Aria hooks 경로

### 3.1 export 여부와 역할

모두 루트 entry(`react-aria`, `react-stately`)에서 나온다. Tide 관례대로 서브패스 대신 루트에서 import한다(Combobox 주석 참고).

| hook                                                                  | 패키지        | 돌려주는 것(설치본 타입)                                                                                                                    | DatePicker에서 쓰는 곳  |
| --------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `useDatePickerState`                                                  | react-stately | `DatePickerState`: `value`, `setValue`, `isOpen`, `setOpen`, `open/close/toggle`(OverlayTriggerState), `isInvalid`, `formatValue`           | 루트                    |
| `useDatePicker(props, state, ref)`                                    | react-aria    | `groupProps`, `labelProps`, `fieldProps`, `buttonProps`, `dialogProps`, `calendarProps`, `descriptionProps`, `errorMessageProps`, 검증 결과 | 루트                    |
| `useDateFieldState`                                                   | react-stately | `segments`, `value`, `isInvalid`, `increment` 등. **`locale`과 `createCalendar`가 필수 옵션**                                               | 세그먼트 입력 칸        |
| `useDateField(props, state, ref)`                                     | react-aria    | `fieldProps`, `inputProps`(숨은 input), `labelProps` 등                                                                                     | 세그먼트 입력 칸        |
| `useDateSegment(segment, state, ref)`                                 | react-aria    | `segmentProps`(`role="spinbutton"`, `contentEditable`, `inputMode="numeric"`, `data-placeholder`)                                           | 세그먼트 하나           |
| `useCalendarState`                                                    | react-stately | `CalendarState`: `focusedDate`, `visibleRange`, `selectDate`, `isCellDisabled`, `isCellUnavailable` 등. `locale`·`createCalendar` 필수      | 달력                    |
| `useCalendar(props, state)`                                           | react-aria    | `calendarProps`, `prevButtonProps`, `nextButtonProps`, `title`(예: `2026년 12월`)                                                           | 달력 머리               |
| `useCalendarGrid(props, state)`                                       | react-aria    | `gridProps`, `headerProps`, `weekDays`, `weeksInMonth`. 옵션 `weekdayStyle`, `firstDayOfWeek`                                               | `<table>`               |
| `useCalendarCell(props, state, ref)`                                  | react-aria    | `cellProps`, `buttonProps`, `isSelected`, `isFocused`, `isDisabled`, `isUnavailable`, `isOutsideVisibleRange`, `formattedDate`              | `<td>` 안 날짜 버튼     |
| `useDateRangePicker`·`useRangeCalendar`                               | react-aria    | 범위 선택용. 같은 구조에 `startName`·`endName`                                                                                              | 범위 선택(후속)         |
| `useCalendarMonthPicker`·`useCalendarYearPicker`·`useCalendarHeading` | react-aria    | 3.53.1에 새로 보이는 월·연 선택 hook                                                                                                        | 연·월 빠른 이동(검토만) |

- `useCalendarState`는 `selectionMode: 'single' | 'multiple'`을 받는다(react-stately 3.51.0 `CalendarSelectionMode`). 여러 날 선택도 같은 hook으로 된다.
- `useDatePicker`는 바깥 요소에 `role="group"`과 `aria-labelledby`를 붙이고, 안의 DateField는 `role="presentation"`이 된다(`useDateField.mjs` 97–106행).
- 세그먼트는 터치 기기(iOS VoiceOver)에서 `role="textbox"`로 바뀐다(`useDateSegment.mjs` 303행). 테스트에서 role로 찾을 때 주의한다.
- 한글 IME: 세그먼트는 `beforeinput`의 `insertCompositionText`를 따로 처리한다(`useDateSegment.mjs` 250–269행). Combobox처럼 Tide가 조합 키를 걸러낼 필요가 있는지는 실제 입력기로 확인해야 한다(확인 불가).

### 3.2 폼 제출과 검증

- `useDateField`의 `inputProps`가 숨은 input이다. `name`·`form`(`InputDOMProps`)을 받고 값은 `state.value?.toString()`, 즉 `"2026-12-04"`다.
- `validationBehavior: "native"`면 `type="hidden"` 대신 `hidden` 속성을 단 `type="text"`가 되고 `required`가 붙는다. 비어 있으면 제출이 막힌다(`useDateField.mjs` 124–135행). Combobox·Select와 같은 `validationBehavior: "native"`를 쓰면 된다.
- `minValue`·`maxValue`를 벗어나면 `state.isInvalid`가 `true`가 된다.

### 3.3 `@internationalized/date` 의존

- react-aria 3.53.1의 루트 export에는 날짜 **값**(`CalendarDate`, `parseDate`, `today`, `GregorianCalendar`, `createCalendar`)이 없다. 타입 `DateFormatter`와 `DateValue`·`DateRange`만 있다.
- `useDateFieldState`·`useCalendarState`가 `createCalendar` 함수를 필수로 받으므로 Tide 코드가 `@internationalized/date`를 import해야 한다. → components `dependencies`에 `"@internationalized/date": "catalog:"`, catalog에 `^3.12.4`를 더한다. react-aria와 같은 범위라 한 벌로 합쳐진다.
- `createCalendar`(모든 달력 체계)를 import하면 약 4KB(gzip)가 늘었다. Tide는 서기력만 쓰므로 `() => new GregorianCalendar()`를 넘기는 쪽을 권한다. React Aria 문서도 「필요한 달력만 직접 구현해도 된다」고 적는다(`CalendarStateOptions.createCalendar` JSDoc).
- browser 테스트의 `optimizeDeps.include`(packages/components `vitest.config`)에 `@internationalized/date`를 더해야 한다. 실행 중 새 의존을 발견하면 페이지가 다시 로드되기 때문이다(파일 주석).

## 4. 측정

### 4.1 번들 크기

방법: 이름만 import한 entry를 Vite 8.3.6 lib 모드(ES, minify)로 묶고 React·ReactDOM은 뺐다. 전체 파일을 `gzip -9`로 쟀다. Tide 연결 코드는 넣지 않았다.

| entry                                                                                             | min     | min+gzip |
| ------------------------------------------------------------------------------------------------- | ------- | -------- |
| ① Tide가 이미 쓰는 hook(useComboBox, useSelect, usePopover, useDialog, Overlay, useMenu 등)       | 251.2KB | 57.7KB   |
| ② ① + 날짜 hook 9개 + `I18nProvider`·`useDateFormatter` + `GregorianCalendar`·`parseDate`·`today` | 439.5KB | 101.3KB  |
| ③ ② + `createCalendar`(모든 달력)                                                                 | 453.6KB | 105.3KB  |
| 날짜 hook만 따로(①없이)                                                                           | 264.3KB | 61.8KB   |
| react-day-picker 10.0.2 `DayPicker` + `ko` locale(date-fns 포함)                                  | 103.3KB | 24.8KB   |

- Tide 기준 **늘어나는 양은 ②−① ≈ 43.6KB(gzip)** 다. unbundle 빌드라 DatePicker를 쓰지 않는 앱 번들에는 들어가지 않는다(모노레포 규칙 「import와 진입점」).
- ② 결과에 `ar-AE` 같은 다른 언어 키가 10곳 들어 있다. 달력·날짜 입력 번역 사전이 모든 언어를 싣기 때문이다. React Aria 문서는 `@react-aria/optimize-locales-plugin`으로 앱이 쓰는 언어만 남기라고 안내한다(Next.js Turbopack 예시 포함). Tide 문서 사이트에 이 안내를 적을지는 결정 항목이다.

### 4.2 ko-KR 로케일과 타임존(Node, @internationalized/date 3.12.4, 시스템 타임존 Asia/Seoul)

| 항목                                          | ko-KR                                     | en-US           |
| --------------------------------------------- | ----------------------------------------- | --------------- |
| 날짜 부분 순서(`formatToParts`)               | `2026` `. ` `12` `. ` `04` `.` (연·월·일) | 월/일/연        |
| 주 시작                                       | 일요일(2026-12-04 → 2026-11-29)           | 일요일          |
| 요일(`narrow`)                                | 일,월,화,수,목,금,토                      | S,M,T,W,T,F,S   |
| 달력 제목(year+month long)                    | `2026년 12월`                             | `December 2026` |
| `ko-KR-u-fw-mon` 또는 `firstDayOfWeek: "mon"` | 월요일 시작(2026-11-30)                   | —               |

- 세그먼트 순서는 locale의 날짜 형식을 따르므로 `ko-KR`이면 연·월·일이다. 빈 세그먼트 placeholder는 `연도`·`월`·`일`이다(react-stately `placeholders.mjs` `ko`).
- 스크린리더 문구도 한국어 번역이 있다: 버튼 이름 「달력」, 세그먼트 이름 「년」「월」「일」, 「오늘, …」「… 선택됨」「이전」「다음」(react-aria `intl/datepicker/ko-KR`, `intl/calendar/ko-KR`).
- `firstDayOfWeek`는 설치 버전의 `DatePickerProps`, `CalendarPropsBase`, `AriaCalendarGridProps`에 모두 있다(`'sun' | … | 'sat'`).
- **타임존 함정(실측):** `new Date("2026-12-04")`는 UTC 자정이다. 같은 코드가 `TZ=America/Los_Angeles`에서 `getDate()` = **3**이 됐다. `parseDate("2026-12-04").toDate("Asia/Seoul")`은 `2026-12-03T15:00:00Z`다. 날짜만 다루는 값을 `Date`로 오가면 하루가 밀린다.
- `parseDate("2026-12-4")`는 예외를 던진다(`Invalid ISO 8601 date string`). 문자열 API면 잘못된 값 처리를 정해야 한다(6절).

### 4.3 로케일이 정해지는 방식

- `useLocale()`은 `I18nProvider`가 없으면 `navigator.language`를 쓰고, 서버 렌더와 hydration 동안에는 `en-US`를 쓴 뒤 hydration 후 바꾼다(`useDefaultLocale.mjs` 22·42–57행).
- 그래서 Next.js에서 `I18nProvider` 없이 쓰면 **서버 HTML은 월/일/연, hydration 뒤 연·월·일**로 바뀐다. 세그먼트 순서가 한 번 바뀌어 보인다.
- Tide에는 아직 `I18nProvider`를 쓰는 곳이 없다. Toast는 React Aria 번역을 그대로 따르고, NumberFormatInput은 `locale` prop을 받는다. DatePicker도 `locale` prop을 받아 안에서 `I18nProvider`로 감싸는 방법과, 앱에 `I18nProvider`를 두라고 안내하는 방법이 있다(6절).

## 5. 대안 비교

| 경로                           | 의존성                                                                   | 크기(gzip, Tide 기준 증가)    | 접근성                                                                         | ADR 0004 적합성                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------ | ----------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| **React Aria hooks(권고)**     | 이미 있는 react-aria·react-stately + `@internationalized/date` 직접 선언 | 약 43.6KB                     | 세그먼트 spinbutton, 달력 grid 키보드, 한국어 문구, 폼 검증까지 제공           | 맞는다. hooks 층만 쓰고 마크업은 Tide가 쓴다. 새 외부 라이브러리가 아니다                            |
| react-day-picker 10 + date-fns | `react-day-picker`, `date-fns ^4.1.0`, `@date-fns/tz`                    | 24.8KB(+세그먼트 입력은 따로) | 달력 grid 키보드·`autoFocus`·`navLayout` 지원(v9.14 문서). 날짜 입력 칸은 없다 | 어긋난다. DOM 구조를 라이브러리가 정하고 `classNames`·`components`로 바꾼다. 도입하면 ADR이 필요하다 |
| 직접 구현                      | 없음(`Intl`만)                                                           | 작음(측정 안 함)              | 세그먼트 입력·grid 키보드·스크린리더 문구를 혼자 만들고 검증해야 한다          | ADR 0004가 「접근성에 가장 위험」으로 기각한 방향이다                                                |

- react-day-picker는 `Date`를 값으로 쓰므로 4.2절의 타임존 문제를 Tide가 감싸야 한다. 입력 칸은 Tide `Input` + 직접 파싱이 된다.
- react-aria-components(`DatePicker` Component)는 ADR 0004가 이미 기각했다(구조를 라이브러리에 맡김).

## 6. Tide 내부와의 연결

| 대상                                            | 재사용 가능 여부 | 메모                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useOverlayPresence` → `OverlayPortal`          | 그대로           | 달력 popover를 DOM에 둘지 정하고 portal한다. 달력 셀에 포커스가 오므로 `focusManagement` 기본값(true)으로 닫힐 때 달력 버튼으로 포커스가 돌아온다(Select와 같다).                                                                                                                                                                                                                                                                      |
| `useOverlayTheme(triggerRef, popoverRef)`       | 그대로           | 기준은 group 요소.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `usePopoverOverlay`                             | 그대로           | `DatePickerState`가 `OverlayTriggerState`를 확장하므로 state를 그대로 넘긴다(설치본 타입). 기준 `triggerRef`는 group 요소, `bottom start`, 4px. 모달 기본(바깥 inert·스크롤 잠금)이 맞다. 포커스가 달력 안으로 들어가기 때문이다.                                                                                                                                                                                                      |
| `useDialog`                                     | 그대로           | `dialogProps`를 popover 표면에 붙인다. 역할 hook은 portal 안쪽에서 부른다(ADR 0018, PopoverContentInner와 같은 구조). 숨은 `DismissButton` 두 개도 둔다.                                                                                                                                                                                                                                                                               |
| `overlayClass`의 `overlaySurfaceClass`·motion   | 그대로           | 「가끔 씀」 `popoverMotionClass` 또는 목록과 같은 `frequentMotionClass` 중 고른다(UX 결정).                                                                                                                                                                                                                                                                                                                                            |
| `useFieldControl`·`FieldContext`                | 일부             | `describedBy`→`aria-describedby`, `invalid`·`disabled`·`required` 우선순위는 그대로 쓴다. **label은 문제가 있다**: Field label은 `<label for={controlId}>`인데 group `div`·세그먼트(`contentEditable` div)는 label을 붙일 수 있는 요소가 아니다. CheckboxGroup처럼 `labelId`를 `aria-labelledby`로 쓰고 Field `group`을 쓰거나, Field가 이 경우를 따로 다뤄야 한다(결정 항목).                                                         |
| `inputClass`(`inputBaseClass`·`inputSizeClass`) | 일부             | 높이·padding·글자(`inputSizeClass`)는 그대로 맞출 수 있다. `inputBaseClass`는 `<input>` 자신의 `focus:`·`aria-invalid:`·`disabled:`·`placeholder:`에 기대므로 group `div`에는 `focus-within:`·`data-invalid`·`data-disabled` 판이 필요하다. `focus-field` utility도 오류 판을 `&[aria-invalid="true"]`로 고르는데 `group` 역할에는 `aria-invalid`를 쓸 수 없다. 공통 class를 나누거나 foundation utility에 data 속성 판을 더해야 한다. |
| 아이콘                                          | 있음             | `@tide-design/icons`에 `CalendarIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronDownIcon`(그 밖 `CalendarDaysIcon` 등)이 생성돼 있다.                                                                                                                                                                                                                                                                                            |
| size(ADR 0024)                                  | 그대로           | `InputSize`(`sm` 32px·`md` 40px·`lg` 48px, `xs` 제외). Combobox·Select와 같다. 달력 popover 안 글자 크기는 size와 무관하게 고정할지 결정한다.                                                                                                                                                                                                                                                                                          |
| `"use client"`                                  | —                | 모든 hook 사용 파일이 머리에 적는다. 루트 `DatePicker.tsx`, 세그먼트·달력 하위 Component, hooks 파일 모두 해당된다.                                                                                                                                                                                                                                                                                                                    |

## 7. 제안 파일 구조

`.claude/rules/monorepo-structure.md` 7·7-1을 따른다.

```
packages/components/src/
├── DatePicker/
│   ├── index.ts                       # DatePicker, DatePickerProps, DatePickerOwnProps
│   ├── DatePicker.tsx                 # useDatePickerState + useDatePicker, group·버튼·숨은 input 조립
│   ├── DatePicker.test.tsx
│   ├── components/
│   │   ├── DateSegments.tsx           # useDateFieldState + useDateField
│   │   ├── DateSegment.tsx            # useDateSegment
│   │   ├── DatePickerPopover.tsx      # presence + OverlayPortal
│   │   └── DatePickerPopoverInner.tsx # useOverlayTheme + usePopoverOverlay + useDialog
│   ├── libs/
│   │   └── isoDate.ts                 # 문자열 ↔ CalendarDate (공개 API를 문자열로 할 때)
│   └── constants/
│       └── datePickerClass.ts
└── Calendar/ 또는 DatePicker/components/Calendar*.tsx   # 아래 선택지
```

| 선택지                               | 내용                                                                           | 근거                                                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **A. Calendar 비공개(권고 시작점)**  | 달력을 `DatePicker/components/{Calendar,CalendarGrid,CalendarCell}.tsx`에 둔다 | 규칙 3번 「언젠가 쓸 테니 처음부터 올리지 않는다」. 쓰는 곳이 DatePicker 하나다.                                               |
| B. Calendar 공개                     | `Calendar/` 폴더를 따로 두고 DatePicker가 import한다                           | 페이지에 박힌 달력(예약 화면 등)이 필요하면 공개한다. 그때 Calendar가 다른 공개 Component가 되므로 자기 폴더를 갖는다(규칙 7). |
| C. DateRangePicker를 함께 고려       | Calendar를 `_internal/components/`로 올리고 범위 달력과 나눠 쓴다              | 범위 선택이 실제로 생길 때 승격한다(규칙 3).                                                                                   |
| DateField(세그먼트 입력만) 공개 여부 | 처음에는 비공개                                                                | 달력 없는 날짜 입력 수요가 확인되면 `DateField/`로 승격한다. 공개하면 GLOSSARY에 이름을 더한다.                                |

- `libs/isoDate.ts`처럼 순수 함수는 `libs`, class 맵은 `constants`에 둔다(규칙 1). 테스트는 `isoDate.test.ts`로 옆에 둔다(규칙 9).
- 진입점 `src/index.ts`에 이름을 하나씩 더하고, ADR 0031에 따라 `DatePickerOwnProps`와 JSDoc 목록을 함께 쓴다(`test/ownProps.test.ts`가 검사).

## 8. 테스트

`docs/agents/testing.md` 규칙을 따른다.

- **오늘 날짜에 기대지 않는다.** 대부분 테스트는 `defaultValue="2026-12-04"`처럼 값을 주고, 빈 값에서 달력을 여는 테스트는 내부 `placeholderValue`·`defaultFocusedValue`로 기준일을 고정한다.
- 「오늘 표시」 테스트만 시계를 고정한다. vitest 5.1.0 `vi.setSystemTime`은 가짜 타이머를 켜지 않으면 `Date.*`만 바꾼다(설치본 `index.d.ts` JSDoc). `@internationalized/date`의 `today()`는 `Date.now()`에서 계산하므로 여기에 걸린다. testing.md의 「가짜 타이머와 locator 명령」 문제를 피하려면 `vi.useFakeTimers`는 쓰지 않는다. 끝나면 `vi.useRealTimers()`로 되돌린다.
- **로케일 고정:** 테스트를 `I18nProvider locale="ko-KR"`로 감싼다(Combobox 테스트가 이미 `I18nProvider`를 import한다). 브라우저 기본 언어에 따라 세그먼트 순서가 바뀌지 않게 한다. en-US 순서 테스트도 하나 둔다.
- **세그먼트 키보드:** `getByRole("spinbutton", { name: /년/ })`로 찾아 포커스한 뒤 숫자·화살표를 보낸다. testing.md 「키 입력 나누기」대로 숫자 입력과 탐색 키를 한 `userEvent.keyboard()`에 붙이지 않고, 세그먼트 값(`aria-valuetext`)을 확인한 뒤 다음 키를 보낸다. 세그먼트는 칸이 차면 다음 세그먼트로 포커스를 옮긴다(`useDateSegment.mjs` `focusNext`).
- **달력 키보드:** 버튼으로 연 뒤 포커스가 선택된 날짜(없으면 기준일) 셀에 있는지 보고, `ArrowRight`·`ArrowDown`·`PageDown`(다음 달)·`Home`/`End`, `Enter` 선택, `Esc` 닫기와 포커스 복귀를 확인한다. 열고 닫는 직후 스타일은 `test/motion.ts`의 `captureWhen`·`captureExit`를 동작 전에 건다.
- **폼:** `name`을 주고 `FormData`로 `"2026-12-04"`가 제출되는지, `required`이면 빈 값 제출이 막히는지 본다.
- **한글 IME:** Combobox처럼 `test/commands`의 `imeCompose`(CDP)로 세그먼트에 조합 입력을 보내 값이 깨지지 않는지 본다. 결과는 확인하지 않았다.
- smoke 앱(`next build`)에서 서버 컴포넌트 page에 DatePicker를 prerender해 `"use client"` 경계와 4.3절 hydration 순서 변화를 본다.

## 9. 제안 공개 API 초안

기존 Component의 이름을 맞췄다: 값은 `value`/`defaultValue`/`onValueChange`(Select·Combobox·NumberFormatInput), boolean은 HTML 이름 `disabled`·`invalid`·`required`·`readOnly`(Input·Combobox, React Aria `isDisabled` 등은 내부에서만), 폼은 `name`·`form`(Combobox), 크기는 `size: InputSize`.

| prop                    | 타입(문자열 API 기준)             | 기본값           | 내부 연결(React Aria)                         | 비고                                                                              |
| ----------------------- | --------------------------------- | ---------------- | --------------------------------------------- | --------------------------------------------------------------------------------- |
| `value`                 | `string \| null`                  | —                | `value`(`parseDate`)                          | 제어. `"YYYY-MM-DD"`                                                              |
| `defaultValue`          | `string`                          | —                | `defaultValue`                                | 비제어. 폼 reset 때 돌아갈 값                                                     |
| `onValueChange`         | `(value: string \| null) => void` | —                | `onChange`(`toString()`)                      | 세그먼트가 모두 찬 뒤 부른다. 모두 지우면 `null`                                  |
| `min` / `max`           | `string`                          | —                | `minValue` / `maxValue`                       | 이름 결정 필요: HTML `<input type="date">`의 `min`/`max` vs React Aria `minValue` |
| `isDateUnavailable`     | `(date: string) => boolean`       | —                | `isDateUnavailable`                           | 이름 결정 필요(함수라 `is` 접두가 자연스럽지만 React Aria 이름과 같다)            |
| `firstDayOfWeek`        | `"sun" \| "mon" \| … \| "sat"`    | locale 기준      | `firstDayOfWeek`                              | 한국 서비스에서 월요일 시작 요구가 있으면 둔다                                    |
| `locale`                | `string`                          | 결정 필요        | `I18nProvider`                                | NumberFormatInput의 `locale`과 같은 이름                                          |
| `onOpenChange`          | `(open: boolean) => void`         | —                | `onOpenChange`                                | Combobox와 같다. `open`/`defaultOpen` 제어는 처음에는 두지 않는다                 |
| `name` / `form`         | `string`                          | —                | `name` / `form`                               | 숨은 input. 값은 `"YYYY-MM-DD"`                                                   |
| `size`                  | `InputSize`                       | `"md"`           | —                                             | `sm` 32px·`md` 40px·`lg` 48px                                                     |
| `invalid`               | `boolean`                         | Field 값         | `isInvalid`                                   | Field 안에서는 직접 준 값이 이긴다                                                |
| `disabled` / `readOnly` | `boolean`                         | Field 값 / false | `isDisabled` / `isReadOnly`                   |                                                                                   |
| `required`              | `boolean`                         | Field 값         | `isRequired` + `validationBehavior: "native"` | 빈 값 제출을 막는다                                                               |
| `granularity`           | 두지 않음(처음)                   | `"day"`          | `granularity`                                 | 시간까지 받으면 값 타입이 `CalendarDateTime`이 되어 API가 커진다. 후속으로 미룬다 |

- 루트 요소는 `div`(group)다. 나머지 props를 어느 요소에 펼칠지(group `div` vs 숨은 input)는 결정 항목이다. Combobox는 `<input>`에 펼친다.
- `CalendarDate` 공개를 고르면 `value: CalendarDate | null`, `min`/`max: DateValue`가 되고, 앱이 `@internationalized/date`를 직접 설치하거나 Tide가 `parseDate`·`today`를 재수출해야 한다. 두 벌이 설치되면 타입이 어긋날 수 있어 peer 또는 재수출이 필요하다.

## 10. 사용자가 정해야 할 것

1. **값 타입:** ISO 문자열(권고) / `CalendarDate` 공개 / `Date`. 문자열이면 형식이 틀린 `value`(예: `"2026-12-4"`)를 받았을 때 빈 값으로 볼지, 개발 모드 경고를 낼지.
2. **로케일 기본값:** `locale` prop 기본값을 `"ko-KR"`로 고정할지, React Aria 기본(`navigator.language`, SSR 중 `en-US`)을 따를지, 앱에 `I18nProvider`를 두라고 안내할지. 고정하지 않으면 Next.js에서 hydration 뒤 세그먼트 순서가 바뀐다.
3. **Field 연결 방식:** `<Field group>`을 쓰게 할지, Field가 DatePicker용 label(`span` + `aria-labelledby`, 누르면 첫 세그먼트 포커스)을 따로 지원할지.
4. **입력 칸 class:** `inputBaseClass`를 group용(`focus-within`·data 속성)으로 나눌지, foundation `focus-field`에 data 속성 오류 판을 더할지.
5. **범위:** 단일 날짜만(권고) / 범위(DateRangePicker) / 시간 포함. Calendar·DateField를 처음부터 공개할지(권고: 비공개로 시작).
6. **prop 이름:** `min`/`max` vs `minValue`/`maxValue`, `isDateUnavailable` 이름.
7. **번들 안내:** 문서 사이트에 `@react-aria/optimize-locales-plugin` 안내를 넣을지.
8. **주 시작 요일·연월 이동:** `firstDayOfWeek`를 공개할지, 연·월 빠른 이동(`useCalendarYearPicker` 등)을 넣을지(UX 리서치와 함께 정한다).

## 11. 확인하지 못한 것

- context7에 react-aria 3.53.1 판 문서가 없어 현재 문서로 확인했다. 설치본 타입·구현과 다른 부분은 설치본을 따랐다.
- `useCalendarMonthPicker`·`useCalendarYearPicker`·`useCalendarHeading`의 동작과 반환값은 export만 확인했다.
- 실제 휴대폰(iOS VoiceOver의 textbox 전환, Android 숫자 키보드)과 실제 한글 입력기에서 세그먼트 입력은 시험하지 않았다.
- Tide 연결 코드를 넣은 실제 DatePicker 번들 크기, `optimize-locales-plugin` 적용 후 크기는 재지 않았다.
- react-day-picker 10의 접근성 동작은 v9.14 문서로만 봤다(10.0 문서는 context7에서 확인 불가).
- Next.js prerender에서 hydration 뒤 세그먼트 순서가 실제로 바뀌는지는 코드(`useDefaultLocale`)로만 추론했고 smoke 앱으로 재현하지 않았다.
