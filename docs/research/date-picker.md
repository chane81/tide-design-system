# DatePicker UX·레퍼런스 리서치

질문: Tide에 날짜를 고르는 Component를 더할 때, 어떤 형태를 먼저 만들고 무엇을 뒤로 미룰 것인가? 다른 디자인 시스템과 표준은 날짜 입력을 어떻게 다루는가?

확인 날짜: 2026-12-04. 공개 문서와 예제 페이지만 읽었다. Tide 코드와 의존성은 바꾸지 않았다. 라이브러리 API 세부와 구현 방법은 [기술 구현 리서치](date-picker-implementation.md)가 맡는다.

외부 디자인 시스템은 「시스템 A」…「시스템 L」로 적는다. 이 문서 안에서만 쓰는 이름이고 다른 리서치 문서의 「시스템 A」와 같은 시스템이 아니다. 기술 선택 후보인 라이브러리(react-aria, `@internationalized/date`, react-day-picker, date-fns, dayjs)와 표준(W3C WAI-ARIA APG, WCAG)은 이름을 그대로 쓴다.

## 1. 요약

- **권고 1차 범위: 단일 날짜 `DatePicker`와 인라인 `Calendar`.** 확신 높음.
  - 입력은 **세그먼트 입력**(연·월·일 칸)과 팝오버 달력을 함께 둔다. 키보드만으로 칠 수 있고, 달력은 보조다.
  - 값은 시각이 없는 **달력 날짜**(예: `2026-12-04`)로 다룬다. 타임존 문제가 생기지 않는다. 폼에는 ISO 문자열로 제출한다.
  - 한국어 기본: 연-월-일 순서, 주 시작 일요일, 요일 `일`~`토`. `Intl`이 그대로 만들어 준다.
  - 상태와 크기는 기존 입력(`Input`·`Select`·`Combobox`)과 같게 둔다: `size`(`sm`·`md`·`lg`), `invalid`, `disabled`, `readOnly`, Field 연결.
- **2차: `DateRangePicker`(기간).** 확신 중간. 비교한 시스템 대부분이 갖췄고 한국 서비스의 조회 화면에서 자주 쓴다. 다만 두 달 표시, 시작·끝 안내, 폼 값 두 개 등 결정할 것이 많아 따로 만든다.
- **뒤로 미룸:** 날짜+시간, 월·연·주·분기 picker, 프리셋(오늘·지난 7일), 여러 날짜 선택, 공휴일 표시, 음력. 확신 중간. 앱마다 요구가 갈리고, 공휴일·음력은 데이터 주인이 Tide가 아니다.
- **하지 않음(권고):** 모바일에서 native `<input type="date">`로 바꾸기. 모양과 값 모델이 둘로 갈린다. 비교한 시스템 중 이를 기본으로 하는 곳은 없었다.

## 2. 조사 대상

| 이름                  | 성격                                              | 읽은 문서                                     |
| --------------------- | ------------------------------------------------- | --------------------------------------------- |
| 시스템 A              | 범용 React 시스템. 사용자가 예로 든 레퍼런스      | DatePicker 문서·API 표                        |
| 시스템 B              | 범용 React 시스템의 날짜 전용 패키지              | DatePicker 문서, API 표, Field 문서           |
| 시스템 C              | 범용 React 시스템의 날짜 패키지                   | DatePickerInput 문서                          |
| 시스템 D              | headless 시스템                                   | Date Picker 문서·API 표·키보드 표             |
| 시스템 E              | 복사해 쓰는 Component 모음(react-day-picker 기반) | Date Picker 문서, Calendar 원본               |
| 시스템 F              | 기업용 시스템                                     | Date picker 사용 가이드                       |
| 시스템 G              | 기업용 시스템                                     | Date picker 예제·코드 문서                    |
| 시스템 H              | 플랫폼 가이드라인(모바일 중심)                    | 날짜 선택 Component 문서                      |
| 시스템 I              | 기업용 시스템                                     | DatePicker 타입 선언                          |
| 시스템 J              | 정부 서비스 시스템(해외)                          | Date input 가이드                             |
| 시스템 K              | 정부 서비스 시스템(한국)                          | 달력 Component 가이드                         |
| 시스템 L              | 한국 서비스의 시스템                              | Date picker 문서(내용 일부만 읽힘)            |
| React Aria Components | headless 라이브러리(Tide가 이미 의존)             | DatePicker, DateRangePicker 문서              |
| react-day-picker      | 달력 라이브러리                                   | 소개 페이지                                   |
| W3C APG               | 표준 예제                                         | Date Picker Dialog, Date Picker Combobox 예제 |

## 3. 비교표

### 3.1 제공 형태

| 시스템                | 단일          | 범위          | 날짜+시간              | 월·연               | 주·분기   | 인라인 달력                | 프리셋          | 여러 날짜               |
| --------------------- | ------------- | ------------- | ---------------------- | ------------------- | --------- | -------------------------- | --------------- | ----------------------- |
| A                     | ✅            | ✅            | ✅                     | ✅                  | ✅·✅     | ✅(패널)                   | ✅              | ✅                      |
| B                     | ✅            | ✅(유료 등급) | ✅                     | ✅(`views`)         | ✗         | ✅(Static·Calendar)        | 확인 불가       | ✗                       |
| C                     | ✅            | ✅            | ✅(별도 Component)     | ✅(별도)            | 확인 불가 | ✅                         | ✅              | ✅                      |
| D                     | ✅            | ✅            | 확인 불가              | ✅(view 전환)       | 확인 불가 | ✅                         | ✅              | ✅                      |
| E                     | ✅            | ✅            | 예시만(시간 입력 조합) | 연·월 드롭다운      | ✗         | ✅                         | 예시 수준       | react-day-picker가 지원 |
| F                     | ✅            | ✅            | 시간 picker 따로       | ✗                   | ✗         | ✗                          | ✗               | ✗                       |
| G                     | ✅            | ✗             | ✅(별도 Component)     | ✗                   | ✗         | ✅(Calendar 따로)          | ✗               | ✗                       |
| H                     | ✅            | ✅            | 시간 picker 따로       | ✗                   | ✗         | 확인 불가                  | ✗               | ✗                       |
| I                     | ✅            | ✗             | ✗                      | 월 picker 표시 옵션 | ✗         | ✅(Calendar)               | 「오늘로 이동」 | ✗                       |
| J                     | ✅(칸 3개)    | ✗             | ✗                      | ✗                   | ✗         | ✗(달력 없음)               | ✗               | ✗                       |
| K                     | 달력 가이드만 | 확인 불가     | 확인 불가              | 확인 불가           | ✗         | ✅(달력 표시)              | ✗               | ✗                       |
| L                     | ✅            | ✅            | 시간 picker 따로       | 확인 불가           | 확인 불가 | 확인 불가                  | 확인 불가       | 확인 불가               |
| React Aria Components | ✅            | ✅            | ✅(`granularity`)      | ✗(달력은 일 단위)   | ✗         | ✅(Calendar·RangeCalendar) | ✗               | ✗                       |

- 범위는 대부분 있다(12곳 중 확인된 곳 9곳). 시간은 대개 **별도 Component**다.
- 월·주·분기 picker는 시스템 A·B·C·D만 있다. 관리 화면 중심 시스템이다.

### 3.2 입력 방식

| 시스템                | 방식                                                                                       | 모바일 native `type="date"`                   |
| --------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------- |
| A                     | 자유 텍스트 + `format`으로 파싱. 마스크 형식 옵션 있음. `inputReadOnly`로 입력 막기        | 쓰지 않음                                     |
| B                     | **세그먼트 입력**(Field). 날짜를 섹션으로 나누고 섹션마다 편집                             | 쓰지 않음. 대신 모바일에선 달력을 모달로 띄움 |
| C                     | 기본(`DatePickerInput`)은 **입력 불가**, 누르면 달력. 텍스트 입력은 다른 Component         | 쓰지 않음. `dropdownType="modal"` 선택        |
| D                     | 자유 텍스트 + `parse`·`format` 함수                                                        | 쓰지 않음                                     |
| E                     | 기본은 버튼 트리거 + 달력(입력 불가). 입력 예시·자연어 예시 따로                           | 쓰지 않음                                     |
| F                     | 자유 텍스트(형식은 도움말로 안내) + 달력. 「simple」은 칸만                                | 문서에 언급만 있음(세부 확인 불가)            |
| G                     | 자유 텍스트 + `parseInputValue`                                                            | 쓰지 않음                                     |
| H                     | 달력 모드와 **입력 모드 전환**(키보드 아이콘)                                              | 플랫폼 자체 구현                              |
| I                     | 기본 입력 불가, `allowTextInput`이면 텍스트 + `parseDateFromString`                        | 쓰지 않음                                     |
| J                     | **일·월·연 칸 3개**(`inputmode="numeric"`). 달력 없음                                      | 쓰지 않음                                     |
| React Aria Components | **세그먼트 입력**(DateField) + 달력 팝오버                                                 | 쓰지 않음                                     |
| APG                   | Dialog 예제: 텍스트 입력 + 달력 버튼. Combobox 예제: 텍스트 입력이 combobox, 달력은 dialog | —                                             |

세 갈래다.

1. **세그먼트**(B, React Aria Components): 형식 오류가 생기지 않고 locale 순서를 지킨다. 스크린리더에서 칸마다 「연」「월」「일」로 읽힌다. 붙여넣기·빠른 자유 입력은 약하다.
2. **자유 텍스트 + 파싱**(A, D, F, G, APG): 익숙하고 붙여넣기에 강하다. 형식 안내와 파싱 실패 처리가 필요하고, `12/04`처럼 locale마다 뜻이 갈린다.
3. **달력만**(C·E·I 기본): 단순하지만 먼 날짜(생년월일)는 느리다. 시스템 J는 반대로 **아는 날짜는 달력 없이 칸으로** 받으라고 권한다: "Use the date input component when you're asking users for a date they'll already know".

### 3.3 달력 UI

| 시스템                | 월 이동 | 연·월 빠른 선택                              | 여러 달 표시           | 주 시작                         | 오늘 표시       | 비활성 날짜                                                           | 주말·공휴일               | 주 번호             |
| --------------------- | ------- | -------------------------------------------- | ---------------------- | ------------------------------- | --------------- | --------------------------------------------------------------------- | ------------------------- | ------------------- |
| A                     | ✅      | 헤더 클릭 → 연·10년 패널                     | 범위에서 2달           | locale(dayjs)                   | ✅              | `minDate`·`maxDate`·`disabledDate(fn)`                                | `cellRender`로 직접       | `showWeek`          |
| B                     | ✅      | `views`·`openTo`, `yearsOrder`               | 범위에서 2달           | adapter locale                  | ✅              | `minDate`·`maxDate`·`shouldDisableDate`·`disablePast`·`disableFuture` | 직접                      | `displayWeekNumber` |
| C                     | ✅      | 헤더 클릭 → 연·10년                          | 열 수 옵션             | `firstDayOfWeek`                | 확인 불가       | `minDate`·`maxDate`·`excludeDate`                                     | `weekendDays`             | 확인 불가           |
| D                     | ✅      | view 전환(`defaultView`·`minView`·`maxView`) | `numOfMonths`          | `startOfWeek`                   | ✅              | `min`·`max`·`isDateUnavailable`                                       | 직접                      | `showWeekNumbers`   |
| E                     | ✅      | 연·월 드롭다운(`captionLayout`)              | ✅                     | react-day-picker 옵션           | ✅              | react-day-picker 조건(matcher)                                        | 직접                      | 지원                |
| F                     | ✅      | 연도 입력                                    | 범위에서 확인 불가     | locale                          | ✅              | min·max                                                               | ✗                         | ✗                   |
| G                     | ✅      | 확인 불가                                    | ✗                      | `weekStartDay`                  | ✅              | `minDate`·`maxDate`·`disabled`(ISO 배열)·`disabledDateFilter`         | ✗                         | ✗                   |
| I                     | ✅      | 월 picker 함께·겹쳐 보이기                   | ✗                      | `firstDayOfWeek`                | ✅              | `minDate`·`maxDate`                                                   | ✗                         | `showWeekNumbers`   |
| K                     | ✅      | 유형에 따라 연·월 컨트롤                     | —                      | 「지역·언어에 따라 다름」       | ✅(별도 식별자) | 「선택할 수 없는 날짜」 상태                                          | 범례로 휴관일·공휴일 예시 | —                   |
| React Aria Components | ✅      | 기본 없음(직접 조합)                         | `visibleDuration` 방식 | `firstDayOfWeek`(기본은 locale) | ✅              | `minValue`·`maxValue`·`isDateUnavailable`                             | 직접                      | ✗                   |

- 비활성 날짜는 **최소·최대 + 함수 하나**가 거의 표준이다. 이름만 다르다.
- 공휴일을 내장한 시스템은 없다. 모두 칸 렌더 함수나 `isDateUnavailable`로 앱이 넣는다. 시스템 K는 「휴관일·공휴일」을 **범례와 대체 텍스트로 일관되게** 표시하라고 권한다.
- 시스템 K는 상태를 **색만으로 구분하지 말라**고 명시한다(굵기·밑줄·모양·식별자). 오늘·선택된 날짜에 텍스트 설명을 붙이라고 한다. Tide 원칙 ①과 같다.

### 3.4 값 모델

| 시스템                | 값 타입                                                                                     | 타임존                      | 제어·비제어                                     | 폼 제출                  |
| --------------------- | ------------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------- | ------------------------ |
| A                     | dayjs 객체                                                                                  | dayjs에 맡김                | `value`·`defaultValue`·`onChange`               | 확인 불가                |
| B                     | adapter가 정한 객체(dayjs·date-fns 등 선택)                                                 | `timezone` prop             | `value`·`defaultValue`·`onChange`               | `name`                   |
| C                     | 문자열 `YYYY-MM-DD`(예제의 state가 `string \| null`)                                        | 문자열이라 없음             | `value`·`defaultValue`·`onChange`               | `name`(hidden input)     |
| D                     | `@internationalized/date` 값                                                                | `timeZone` prop             | `value`·`defaultValue`·`onValueChange(details)` | `name`                   |
| E                     | `Date`                                                                                      | react-day-picker `timeZone` | 앱이 state로 연결                               | 앱이 직접                |
| G                     | ISO 문자열(`onChange` 인자가 ISO 또는 빈 문자열)                                            | 문자열이라 없음             | `value`·`defaultValue`·`onChange`               | `name`                   |
| I                     | `Date`                                                                                      | 확인 불가                   | `value`·`onSelectDate`                          | 확인 불가                |
| J                     | 칸 3개 각각의 문자열                                                                        | 없음                        | 서버 렌더                                       | 칸마다 `name`            |
| React Aria Components | `@internationalized/date`의 `CalendarDate`(시간 포함 시 `CalendarDateTime`·`ZonedDateTime`) | 값 타입이 구분              | `value`·`defaultValue`·`onChange`               | `name` → ISO 8601 문자열 |

- 시각이 없는 날짜를 `Date`로 다루면 타임존에 따라 하루가 밀리는 문제가 생긴다. 문자열(C·G)이나 날짜 전용 타입(D·React Aria Components)이 이를 피한다.
- 폼 제출은 ISO `YYYY-MM-DD` 문자열이 공통 분모다.

### 3.5 접근성

| 항목              | W3C APG (Dialog 예제)                                     | 시스템·라이브러리에서 본 것                         |
| ----------------- | --------------------------------------------------------- | --------------------------------------------------- |
| 열기              | 「Choose Date」 버튼. Combobox 예제는 입력에서 ↓·Alt+↓    | 대부분 달력 버튼, 일부는 입력 클릭(D `openOnClick`) |
| 날짜 이동         | ←→ 하루, ↑↓ 한 주                                         | 같음(D 키보드 표)                                   |
| Home/End          | **그 주의** 첫날·마지막 날                                | D는 **그 달의** 첫날·마지막 날. 갈린다              |
| PageUp/PageDown   | 이전·다음 달 같은 날(없으면 그 달 마지막 날)              | 같음                                                |
| Shift+PageUp/Down | 이전·다음 해 같은 달                                      | 라이브러리마다 다름(확인 불가 다수)                 |
| Enter/Space       | 고르고 닫고 버튼으로 포커스. 버튼 이름에 고른 날짜를 넣음 | 고르고 닫음                                         |
| Esc               | 고르지 않고 닫음                                          | 같음                                                |
| 포커스 관리       | 날짜 칸은 roving tabindex(`tabindex="0"`은 하나)          | 같음                                                |
| 고른 날짜         | `aria-selected="true"`                                    | 같음. K는 텍스트 설명 추가를 권함                   |
| 달 바뀜 안내      | 연·월 제목에 `aria-live="polite"`                         | —                                                   |
| 트리거 상태       | Combobox 예제: `aria-haspopup="dialog"`, `aria-expanded`  | —                                                   |
| 달력 역할         | 모달 `dialog` 안의 `grid`                                 | 팝오버(비모달)가 많다                               |

- 세그먼트 입력은 칸마다 spinbutton처럼 ↑↓로 값을 바꾼다(B: 한 섹션을 바꿔도 다른 섹션은 바뀌지 않는다).
- 범위의 시작·끝 안내, 오류 연결은 문서에서 세부를 확인하지 못했다. 구현 리서치에서 라이브러리 동작으로 확인한다.

### 3.6 국제화·한국어

`ko-KR`에서 `Intl.DateTimeFormat` 결과(Node v26.12.1에서 실행):

| 옵션                                       | 결과                                 |
| ------------------------------------------ | ------------------------------------ |
| 기본                                       | `2026. 12. 4.`                       |
| `year:numeric, month:2-digit, day:2-digit` | `2026. 12. 04.`                      |
| `dateStyle: long`                          | `2026년 12월 4일`                    |
| `dateStyle: full`                          | `2026년 12월 4일 금요일`             |
| `year:numeric, month:long`(달력 제목)      | `2026년 12월`                        |
| 요일 `weekday: short`                      | `일,월,화,수,목,금,토`               |
| `Intl.Locale('ko-KR')` 주 정보             | `firstDay: 7`(일요일), 주말 `[6, 7]` |

- 연-월-일 순서와 일요일 시작은 locale을 따르면 저절로 맞는다. 시스템 A·B·C·G처럼 dayjs·date-fns 형식 문자열을 직접 받으면 locale과 따로 놀 수 있다. 시스템 G 문서도 "Where possible use locale for date formatting, instead of a custom format"이라고 권한다.
- 세그먼트 입력의 칸 순서와 구분자도 locale에서 나온다(`2026. 12. 04.`).
- **음력:** 기본 지원하는 시스템은 없다. 시스템 A는 불기(Buddhist Era) 예제가 있고, React Aria Components와 react-day-picker는 여러 달력 체계를 지원한다. 한국 음력은 확인하지 못했다.
- **공휴일:** 내장한 곳이 없다(3.3).

### 3.7 크기·상태

| 시스템                | 크기                  | 오류                        | disabled     | readOnly                | 지우기 버튼                 |
| --------------------- | --------------------- | --------------------------- | ------------ | ----------------------- | --------------------------- |
| A                     | `size` 3단계          | `status`(`error`·`warning`) | `disabled`   | `inputReadOnly`(입력만) | `allowClear`(기본 켬)       |
| B                     | 텍스트 필드 쪽 `size` | 검증 오류 자동              | `disabled`   | `readOnly`              | Field `clearable`           |
| C                     | `size`                | `error`                     | `disabled`   | 확인 불가               | `clearable`                 |
| D                     | 스타일은 앱 몫        | `invalid`                   | `disabled`   | `readOnly`              | 지우기 부품                 |
| F                     | `size`                | invalid·warning             | ✅           | read-only               | 확인 불가                   |
| G                     | 확인 불가             | `isInvalid`                 | `isDisabled` | 확인 불가               | 지우기 버튼(이름 지정 가능) |
| I                     | 확인 불가             | 검증 결과 콜백              | `disabled`   | 확인 불가               | 확인 불가                   |
| React Aria Components | 스타일은 앱 몫        | `isInvalid`·검증            | `isDisabled` | `isReadOnly`            | 직접 조합                   |

### 3.8 공개 API 이름 대응

| 개념           | A                   | B                   | C                   | D                       | G                              | I                                  | React Aria Components                |
| -------------- | ------------------- | ------------------- | ------------------- | ----------------------- | ------------------------------ | ---------------------------------- | ------------------------------------ |
| 값             | `value`             | `value`             | `value`             | `value`                 | `value`                        | `value`                            | `value`                              |
| 변경           | `onChange`          | `onChange`          | `onChange`          | `onValueChange`         | `onChange`                     | `onSelectDate`                     | `onChange`                           |
| 최소·최대      | `minDate`·`maxDate` | `minDate`·`maxDate` | `minDate`·`maxDate` | `min`·`max`             | `minDate`·`maxDate`            | `minDate`·`maxDate`                | `minValue`·`maxValue`                |
| 날짜 막기 함수 | `disabledDate`      | `shouldDisableDate` | `excludeDate`       | `isDateUnavailable`     | `disabledDateFilter`           | 확인 불가                          | `isDateUnavailable`                  |
| 주 시작        | locale              | locale              | `firstDayOfWeek`    | `startOfWeek`           | `weekStartDay`                 | `firstDayOfWeek`                   | `firstDayOfWeek`                     |
| 범위           | `RangePicker`       | `DateRangePicker`   | `type="range"`      | `selectionMode="range"` | ✗                              | ✗                                  | `DateRangePicker`                    |
| 선택 단위      | `picker`            | `views`             | 별도 Component      | `minView`·`maxView`     | ✗                              | ✗                                  | `granularity`(시간 쪽)               |
| 표시 형식      | `format`            | `format`            | `valueFormat`       | `format`·`parse`        | `dateFormat`·`parseInputValue` | `formatDate`·`parseDateFromString` | locale                               |
| 고르면 닫기    | `needConfirm`(반대) | `closeOnSelect`     | 확인 불가           | `closeOnSelect`         | 확인 불가                      | 확인 불가                          | `shouldCloseOnSelect`                |
| 폼 이름        | 확인 불가           | `name`              | `name`              | `name`                  | `name`                         | 확인 불가                          | `name`(범위는 `startName`·`endName`) |
| 프리셋         | `presets`           | 확인 불가           | `presets`           | `presets`               | ✗                              | ✗                                  | ✗                                    |

Tide의 기존 입력은 `value`·`defaultValue`·`onValueChange`·`name`·`size`·`invalid`를 쓴다(`Select`·`Combobox`·`NumberFormatInput`). 위 이름 중 Tide 관례에 가까운 것은 시스템 D다.

## 4. 공통 패턴과 갈리는 지점

**공통**

- 입력 칸 + 달력 버튼 + 팝오버 달력. 달력은 월 단위 grid, 앞뒤 달 이동, 오늘 표시.
- 최소·최대 + 날짜 막기 함수.
- 범위는 별도 Component(또는 모드)로, 시간은 별도 Component로.
- 키보드: 화살표(일·주), PageUp/Down(달), Enter(고르기), Esc(닫기), roving tabindex.
- 공휴일·음력은 내장하지 않는다.

**갈리는 곳**

| 지점            | 선택지                                                    | 비고                                  |
| --------------- | --------------------------------------------------------- | ------------------------------------- |
| 입력 방식       | 세그먼트 / 자유 텍스트+파싱 / 달력만                      | 3.2                                   |
| 값 타입         | `Date` / 문자열 / 날짜 라이브러리 객체 / 전용 타입        | 시각 없는 날짜에 `Date`는 타임존 문제 |
| 형식 지정       | locale 자동 / 형식 문자열 prop                            | 형식 문자열은 locale과 어긋날 수 있다 |
| 달력 띄우기     | 팝오버(비모달) / 모달 dialog(APG) / 화면 크기로 전환(B·C) | APG 예제는 모달이다                   |
| Home/End        | 그 주 / 그 달                                             | APG는 주                              |
| 고르면 닫기     | 바로 닫기 / 확인 버튼(A `needConfirm`)                    | 시간이 붙으면 확인 버튼이 흔하다      |
| 연·월 빠른 이동 | 헤더 클릭 → 연 grid / 드롭다운 / 없음                     | 생년월일 같은 먼 날짜에서 차이가 크다 |

## 5. Tide에 대한 권고

### 5.1 1차: `DatePicker` + `Calendar`

- **구성:** 세그먼트 입력 + 달력 버튼(IconButton) + 기존 Popover 위의 `Calendar`. `Calendar`는 따로 공개해 인라인으로도 쓴다.
  - 근거: 원칙 ①(키보드·스크린리더에서 칸 단위로 읽힘, 형식 오류 없음), ②(형식 안내 문구가 필요 없음). Tide가 이미 의존하는 react-aria가 이 형태를 제공한다(세부는 구현 리서치).
- **값:** 시각 없는 날짜. 공개 타입(문자열 `YYYY-MM-DD` / `CalendarDate` / `Date`)은 결정 필요 항목 1.
- **폼:** `name`이면 ISO `YYYY-MM-DD`를 제출한다. Field 안에서 label·설명·오류가 연결된다.
- **제한:** `minValue`·`maxValue`류 + 날짜 막기 함수 하나.
- **달력:** 월 이동, 오늘 표시, 고른 날짜, 막힌 날짜, 바깥 달 날짜. 상태는 색만으로 구분하지 않는다(원칙 ①, 시스템 K 권고). 연·월 빠른 이동은 결정 필요 항목 4.
- **한국어:** locale을 따른다. `ko-KR`이면 `2026. 12. 04.` 순서, 일요일 시작, `2026년 12월` 제목. 주 시작 prop은 두지 않거나 하나만 둔다(원칙 ③).
- **상태·크기:** `size`(`sm`·`md`·`lg`), `invalid`, `disabled`, `readOnly`. 지우기 버튼은 결정 필요 항목 5.
- **키보드:** APG를 따른다(화살표, PageUp/Down, Shift+PageUp/Down, Home/End, Enter, Esc).

### 5.2 2차: `DateRangePicker` (+ `RangeCalendar`)

- 세그먼트 두 묶음(시작·끝), 두 달 나란히 표시, 시작·끝·사이 날짜 표시, 폼 값 두 개(`startName`·`endName` 형태).
- 시작·끝 안내 문구와 끝이 시작보다 앞일 때의 처리를 정해야 한다.

### 5.3 그 뒤

| 항목                      | 이유                                                               |
| ------------------------- | ------------------------------------------------------------------ |
| 날짜+시간(`granularity`)  | 타임존·시간 입력 UX가 따로 필요. 다른 시스템도 대개 별도 Component |
| 프리셋(오늘·지난 7일)     | 범위와 함께 의미가 크다. 2차 뒤 요구가 생기면                      |
| 월·연 picker              | 관리 화면 요구가 생기면                                            |
| 주·분기 picker, 여러 날짜 | 쓰는 곳이 드물다(원칙 ③)                                           |
| 공휴일 표시               | 데이터 주인이 앱. Tide는 날짜 칸에 표시·대체 텍스트 넣는 길만 연다 |
| 음력                      | 라이브러리 지원 확인 불가. 요구가 생기면 다시 조사                 |

### 5.4 결정 필요 항목 (사용자)

1. **공개 값 타입:** 문자열 `YYYY-MM-DD`(Select의 문자열 값과 비슷, 의존 없음) / `@internationalized/date`의 `CalendarDate`(앱이 그 패키지를 알아야 함) / `Date`(익숙하지만 타임존 위험).
2. **입력 방식:** 세그먼트(권고) / 자유 텍스트+파싱 / 둘 다. 붙여넣기 지원이 꼭 필요한가?
3. **달력 띄우기:** 팝오버만 / 작은 화면에선 Dialog로 전환. native `type="date"`는 쓰지 않는 것으로 해도 되는가?
4. **연·월 빠른 이동:** 1차에 넣는가? 넣으면 헤더 클릭 → 연·월 grid / Select 두 개 중 무엇인가? 생년월일 같은 용도를 1차에서 받을지와 이어진다.
5. **지우기 버튼:** 기본으로 둘지, prop으로 켤지. 세그먼트에서는 Backspace로도 지울 수 있다.
6. **고르면 닫기:** 날짜만 있을 때는 바로 닫기(권고)로 고정해도 되는가?
7. **Home/End:** APG(그 주)를 따른다(권고)로 해도 되는가? 라이브러리 기본이 다르면 바꿀지.
8. **이름:** `DatePicker`·`Calendar`·`DateRangePicker`. GLOSSARY는 Select 항목에서 「Picker」를 피하라고 적었다(Select와 혼동). 날짜에는 「DatePicker」가 업계 공통 이름이라 예외로 둘지, `DateField`·`DateInput` 같은 다른 이름을 쓸지.
9. **2차(범위)를 1차와 같은 묶음으로 낼지**, 따로 낼지.

## 6. 확인하지 못한 것

- 시스템 H, 시스템 I의 공식 문서 페이지는 스크립트로 그려져 읽지 못했다. H는 공개 저장소의 Android 문서, I는 타입 선언으로 대신 확인했다.
- 시스템 L은 페이지 본문이 스크립트로 그려져 일부만 읽혔다. 날짜·기간·시간 입력이 있다는 것만 확인했다.
- 시스템 K에 달력과 별개인 날짜 입력 Component가 있는지 확인하지 못했다.
- 범위 선택의 스크린리더 안내 문구(시작·끝), 오류 메시지 연결 방식은 시스템별로 확인하지 못했다.
- 시스템 F의 모바일 native 입력 사용 조건은 문서에 언급만 있고 세부를 확인하지 못했다.
- 한국 음력·공휴일을 지원하는 React 날짜 Component는 찾지 못했다.
- 실제 스크린리더(VoiceOver·NVDA·TalkBack)로 비교하지 않았다.
