# DatePicker는 React Aria hooks로 만들고, 값은 ISO 날짜 문자열로 주고받는다

근거 원칙: ① 접근성이 미려함보다 우선한다, ③ 단순함이 유연함보다 우선한다

날짜 하나를 고르는 공개 Component `DatePicker`를 더한다. ADR 0004는 「DatePicker처럼 외부 라이브러리가 필요해 보이면 먼저 묻는다」고 적었다. 리서치([UX](../research/date-picker.md), [기술 구현](../research/date-picker-implementation.md)) 결과 새 외부 Component 라이브러리 없이, 이미 쓰는 react-aria 3.53.1·react-stately 3.51.0의 날짜 hook으로 만들 수 있었다. 진행은 [date-picker 묶음](../progress/date-picker/README.md)에서 한다.

## 사용자 결정 (2026-12-04)

- **범위:** 1차는 단일 날짜 `DatePicker`(안에 달력 포함). 2차는 `DateRangePicker`로 티켓만 만든다. 시간, 프리셋, 월·연 picker(월·연을 값으로 받는 입력), 공휴일, 음력은 범위 밖이다.
- **달력 연도·월 화면(사용자 결정 2026-12-04, 티켓 10):** 날짜 화면 제목의 연도·월이 각각 버튼이고, 누르면 연도 화면(10년 묶음 + 앞뒤 해, 3열 4줄)·월 화면(12달, 3열 4줄)으로 바뀐다. 해를 고르면 월 화면, 달을 고르면 그 달의 날짜 화면으로 간다. 값이 있으면 고른 해·달을 값에 바로 반영한다(사용자 결정 2026-12-04: `2020-03-12`에서 6월 → `2020-06-12`). 값이 없으면 보이는 달만 옮긴다. 자세한 동작은 아래 「연도·월 화면」.
- **기술 경로:** React Aria hooks(`useDatePicker`·`useDateField`·`useDateSegment`·`useCalendar`·`useCalendarGrid`·`useCalendarCell`과 각 state hook) + Tide 마크업(ADR 0004).
  - `@internationalized/date`를 catalog(`^3.12.4`)와 components `dependencies`에 더한다. react-aria가 날짜 값(`CalendarDate`, `parseDate`, `GregorianCalendar`)을 다시 내보내지 않아 직접 선언해야 import할 수 있다.
  - 달력 체계는 서기력만 쓴다. `createCalendar` 대신 `() => new GregorianCalendar()`를 넘긴다(전체 달력 import보다 약 4KB 작다).
- **공개 값 타입:** ISO 날짜 문자열 `"YYYY-MM-DD"`. `value`·`defaultValue`·`onValueChange`·`min`·`max`·폼 제출 값이 모두 이 모양이다. `CalendarDate`는 내부에서만 쓴다. 시각 없는 날짜를 `Date`로 오가면 타임존에 따라 하루가 밀린다(리서치 4.2 실측).
- **입력 방식:** 세그먼트 입력(연·월·일 칸) + 입력 칸을 누르거나 칸에 포커스하면 여는 Popover 달력. 달력 아이콘은 버튼이 아닌 장식이다(사용자 결정 2026-12-04).
- **표시 형식 `format`:** 기본값 `"yyyy-MM-dd"`. `"yyyy.MM.dd"`, `"yyyy/MM/dd"`, `"dd.MM.yyyy"`처럼 토큰 `yyyy`·`MM`·`dd`를 하나씩 쓰고 사이 글자는 구분자로 본다.
  - 토큰은 Unicode 날짜 형식 관례를 따라 대소문자를 구분한다(월 `MM`). 나중에 시간이 붙어도 분(`mm`)과 겹치지 않는다(티켓 03).
  - React Aria가 locale로 만든 세그먼트 중 `literal`은 버리고, `year`·`month`·`day` 세그먼트를 `format` 순서로 그린 뒤 구분자를 Tide가 직접 넣는다(react-stately 3.51.0 `DateSegment`의 `type`·`isPlaceholder`).
  - `shouldForceLeadingZeros: true`로 `04`처럼 0을 채운다.
  - 빈 칸의 자리표시는 토큰 그대로(`yyyy`·`MM`·`dd`) 보인다.
  - `value`와 폼 제출 값은 `format`과 무관하게 ISO `YYYY-MM-DD`다.
- **locale:** `locale` prop, 기본값 `"ko-KR"`. 안에서 `I18nProvider`로 감싼다. locale은 **달력(제목·요일·주 시작)과 스크린리더 문구만** 맡는다. 입력 칸의 순서·구분자는 `format`이 정한다.
  - Tide 전역 locale provider는 만들지 않는다. 안에서 감싸므로 앱이 바깥에 둔 `I18nProvider`는 DatePicker에 닿지 않는다. 문서(MDX)에 이 점을 안내한다(티켓 03).
  - 그래서 서버 렌더(React Aria 기본 `en-US`)와 hydration 뒤 locale이 달라 세그먼트 순서가 바뀌는 문제(리서치 4.3)는 입력 칸에서 생기지 않는다. 기본값을 고정했으므로 달력 쪽도 서버·브라우저가 같은 locale을 쓴다.

- **Field 연결:** Field가 알아서 처리한다. `<Field group>`을 빠뜨려도 DatePicker가 Field context로 「group 입력」임을 알리고, Field label은 `<label for>` 대신 `aria-labelledby`로 group의 이름이 된다. 설명·오류·`invalid`·`disabled`·`required`는 `useFieldControl` 우선순위를 따른다. group `div`와 세그먼트(`contentEditable`)는 `<label for>`로 이름을 받을 수 없기 때문이다. Field 수정은 [티켓 04](../progress/date-picker/issues/04-focus-field-data-invalid.md)가 맡는다(티켓 03).
- **입력 칸 포커스로 달력을 연다(사용자 결정 2026-12-04, [티켓 09](../progress/date-picker/issues/09-open-on-focus.md)):** 세그먼트에 포커스가 group·Popover 밖에서 새로 들어오면(누르기·터치·Tab) 달력을 열고 포커스는 칸에 둔다. prop 없이 기본 동작이다.
  - 근거: 마우스·터치 사용자는 칸을 누르는 것만으로 달력을 보고, 키보드 사용자는 포커스를 빼앗기지 않고 바로 친다. 친 값이 완성되면 달력이 그 달로 따라간다.
  - 이 경우 Popover는 non-modal(바깥 inert·스크롤 잠금·포커스 가두기 없음)이고 `useDialog`를 쓰지 않는다(열릴 때 dialog로 포커스를 옮기기 때문). 닫힘은 Esc(포커스는 칸에 남음), group·Popover 밖으로 나가는 포커스, 바깥 클릭.
  - **입력 칸 전체가 여는 영역이고 달력 아이콘은 장식이다(사용자 결정 2026-12-04).** 칸 사이·오른쪽 빈 곳·아이콘 어디를 한 번 눌러도 열리므로 버튼이 따로 할 일이 없다. 아이콘은 `aria-hidden`·`pointer-events: none`이라 Tab 순서에 없고 누름은 group이 받는다.
    - react-aria 3.53.1 `useDatePickerGroup`은 group을 마우스로 누르면(`onPressStart`) 누른 요소 바로 앞의 tabbable로, group 자체(빈 곳·아이콘)면 마지막 tabbable로 포커스를 옮기고, 그 칸이 자리표시면 자리표시가 아닌 칸까지 앞으로 거슬러 간다. 그래서 값이 있으면 마지막 칸, 비었으면 첫 칸, 구분자를 누르면 그 앞 칸에 간다. 버튼이 있을 때는 마지막 tabbable이 버튼이라 포커스가 버튼으로 가 첫 누름에 열리지 않았다.
  - Alt+↓(·↑)는 grid로 포커스를 옮기고 모달로 바꾼다. 닫혀 있으면 열고(react-aria 3.53.1 `useDatePickerGroup` 단축키가 `setOpen(true)`), 칸 포커스로 열려 있으면 닫지 않고 포커스만 옮긴다. 키보드 사용자가 grid에 들어가는 길은 이것 하나다.
  - Esc로 닫은 뒤, 고른 뒤 돌아오는 포커스(FocusScope 복원)로는 다시 열지 않는다. 포커스가 칸에 남아 있어도 입력 칸을 다시 누르면 연다(사용자 결정 2026-12-04). `disabled`·`readOnly`면 열지 않는다.
  - 달력은 칸 입력이 끝났을 때만 따라간다(사용자 결정 2026-12-04). 끝남은 react-aria 3.53.1 `useDateSegment`가 다음 칸으로 넘어가는 조건(자릿수가 최댓값 자릿수에 닿거나 숫자를 더 붙이면 최댓값을 넘음)과 칸을 떠날 때다. 치는 중에는 직전 값을 보인다. 칸 값·`onValueChange`는 지금처럼 키마다 바뀐다.
  - 포커스된 칸은 옅은 `bg-primary-subtle` + 기본 글자색이고, 깜빡이는 커서를 값 끝에 직접 그린다(사용자 결정 2026-12-04). React Aria가 선택을 칸 앞에 붙이고(Android 조합 입력 보호) `caret-color: transparent`를 주므로 실제 caret은 쓰지 않는다. 깜빡임은 foundation `animate-caret-blink`다.
  - 접근성: React Aria는 열림 상태를 달력 버튼(`aria-expanded`·`aria-haspopup="dialog"`)에만 준다. 버튼을 없애 이 속성을 붙일 곳이 없다. WAI-ARIA 1.2에서 `aria-expanded`는 group·spinbutton이 받지 않고, `aria-haspopup`은 두 role에서 deprecated다. 전역 속성인 `aria-controls`만 열린 동안 group에 붙여 dialog를 가리킨다.
    - 한계: 스크린리더는 「펼침/접힘」과 「달력 있음」을 알리지 않는다. 칸에서 그대로 치면 값은 들어가고, 달력은 Alt+↓로 들어간다는 안내를 문서(MDX 접근성 절)에 둔다. dialog 이름은 버튼 대신 자기 `aria-label`(「달력」)과 label로 잇는다(「달력 생일」).
- **Home/End:** React Aria 기본을 따른다. **그 달의** 첫날·마지막 날이다(react-stately 3.51.0 `focusSectionStart`가 월 단위 보기에서 `startOfMonth`로 간다). APG 예제(그 주)와 다르지만 키 처리를 덮어쓰지 않는다(티켓 03).

## 기본안 (바꿀 수 있음)

리서치의 결정 항목 중 사용자가 정하지 않은 것이다. 1차를 작게 두는 쪽으로 정했다.

| 항목                       | 기본안                                                                                                                                                                                                        | 근거                                                                                                                                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 형식이 틀린 `value` 문자열 | 빈 값(`null`)으로 보고 개발 모드에서 `console.warn` 한 번. 예외를 던지지 않는다                                                                                                                               | `parseDate("2026-12-4")`는 예외를 던진다. 서버 데이터 하나로 화면 전체가 깨지지 않게 한다. `defaultValue`·`min`·`max`도 같다                                                                                                             |
| 잘못된 `format`            | 토큰이 빠졌거나 겹치거나 모르는 토큰이면 개발 모드 경고 후 기본값 `"yyyy-MM-dd"`를 쓴다                                                                                                                       | 칸이 빠진 입력은 값을 만들 수 없다. 위 값 처리와 같은 방식이다                                                                                                                                                                           |
| prop 이름                  | `value`·`defaultValue`·`onValueChange`·`onOpenChange`·`name`·`form`·`size`·`invalid`·`disabled`·`readOnly`·`required`·`min`·`max`·`isDateUnavailable`·`locale`·`format`                                       | 값·boolean·폼 이름은 Select·Combobox·NumberFormatInput과 같다. `min`/`max`는 HTML `<input type="date">`와 같은 이름·같은 ISO 문자열이다. `isDateUnavailable`은 함수라 `is` 접두가 자연스럽고 「막혔지만 포커스는 가는 날」 뜻이 분명하다 |
| 나머지 props               | 루트 group `<div>`에 펼친다. `ref`도 루트                                                                                                                                                                     | 루트가 group이고 입력 요소가 하나가 아니다(Combobox는 `<input>` 하나라 그쪽에 펼친다)                                                                                                                                                    |
| 입력 칸 모양               | foundation `focus-field`에 `&[data-invalid]` 오류 판을 더하고, `inputClass.ts`에 group용 class(`focus-within`·`data-invalid`·`data-disabled` 판)를 `inputBaseClass` 옆에 둔다. 크기는 `inputSizeClass` 그대로 | group 역할에는 `aria-invalid`를 쓸 수 없다. 오류 판의 주인은 `focus-field`라 foundation에서 고친다(구조 규칙 5). group class는 `inputBaseClass`와 함께 바뀌어야 하므로 같은 파일에 둔다                                                  |
| Calendar·DateField 공개    | 둘 다 비공개. 달력은 `DatePicker/components/`에 둔다                                                                                                                                                          | 쓰는 곳이 하나다(구조 규칙 3). 인라인 달력·달력 없는 입력 수요가 생기면 승격한다. 2차에서 범위 달력과 나눠 쓰면 `_internal/`로 올린다                                                                                                    |
| 연·월 빠른 이동            | 제목의 연도·월 버튼으로 연도·월 화면을 연다(사용자 결정 2026-12-04, 티켓 10). 드롭다운은 두지 않는다                                                                                                          | 생년월일처럼 먼 날짜를 달력에서도 몇 번에 옮긴다. react-aria 3.53.1 `useCalendarYearPicker`·`useCalendarMonthPicker`는 Select용 목록(20년, 묶음 정렬 없음)만 주어 grid는 직접 만든다                                                     |
| 지우기 버튼                | 두지 않는다. 세그먼트에서 Backspace로 지우고, 모두 지우면 `onValueChange(null)`                                                                                                                               | Select·Combobox에도 없다. 필요하면 prop으로 더한다                                                                                                                                                                                       |
| 고르면 닫기                | 날짜를 고르면 닫고 포커스는 칸으로 돌아온다. prop은 두지 않는다                                                                                                                                               | 시간이 없으면 확인 단계가 필요 없다. React Aria 기본(`shouldCloseOnSelect`)과 같다                                                                                                                                                       |
| 달력 띄우기                | Popover만. 작은 화면에서 Dialog로 바꾸지 않고, native `<input type="date">`로도 바꾸지 않는다                                                                                                                 | 모양과 값 모델이 둘로 갈린다. Popover는 Alt+↓로 들어가면 모달(바깥 inert·스크롤 잠금), 칸 포커스로 열면 non-modal이다(`usePopoverOverlay`)                                                                                               |
| 이름 「Picker」            | `DatePicker`로 한다. GLOSSARY의 Select 항목 「Picker 피하기」는 옵션 목록에서 고르는 입력에만 적용하고, 날짜는 예외로 적는다                                                                                  | 날짜 고르기는 업계 공통 이름이 DatePicker다. 옵션 목록과 헷갈릴 일이 없다                                                                                                                                                                |
| `firstDayOfWeek`           | 공개하지 않는다. 월요일 시작은 locale 확장(`ko-KR-u-fw-mon`)으로 한다                                                                                                                                         | 같은 일을 하는 길을 둘 두지 않는다(③). 리서치 4.2에서 확장 태그로 월요일 시작을 확인했다                                                                                                                                                 |
| 번들 안내                  | 문서 MDX에 `@react-aria/optimize-locales-plugin` 안내를 한 단락 넣는다                                                                                                                                        | 번역 사전이 약 43.6KB(gzip) 증가분의 큰 몫이다. 앱이 줄일 수 있는 길만 알린다                                                                                                                                                            |
| 달력 상태 표시             | 오늘·고른 날·막힌 날을 색만으로 구분하지 않는다(오늘은 점이나 굵기, 막힌 날은 취소선). 달력 글자 크기는 `size`와 무관하게 고정                                                                                | 원칙 ①. 스크린리더 문구(「오늘」「선택됨」)는 React Aria 한국어 번역이 맡는다                                                                                                                                                            |
| Popover motion             | `popoverMotionClass`(가끔 씀)                                                                                                                                                                                 | 달력은 목록처럼 자주 여닫지 않는다                                                                                                                                                                                                       |

## 고려한 대안

- **react-day-picker 10 + date-fns:** 더 작다(24.8KB gzip). 달력만 있어 세그먼트 입력을 따로 만들어야 하고, DOM 구조를 라이브러리가 정해 ADR 0004와 어긋난다. 값이 `Date`라 타임존 처리도 감싸야 한다.
- **react-aria-components `DatePicker`:** ADR 0004가 이미 기각했다(구조를 라이브러리에 맡김).
- **직접 구현:** 세그먼트 키보드·grid 키보드·스크린리더 문구를 혼자 만들어야 한다. ADR 0004가 접근성에 가장 위험하다고 본 길이다.
- **`CalendarDate` 공개:** 앱이 `@internationalized/date`를 알아야 하고, 두 벌이 설치되면 타입이 어긋날 수 있다.
- **`Date` 공개:** 익숙하지만 하루가 밀리는 함정이 있다.
- **locale이 입력 칸 순서를 정함(React Aria 기본):** 서버 렌더와 hydration 사이에 순서가 바뀌고, 앱마다 원하는 구분자(`.`·`/`·`-`)를 고를 수 없다. `format`으로 대신했다.

## 남은 위험

- **세그먼트를 locale과 다른 순서로 그린다.** 티켓 06에서 browser 테스트로 확인했다(2026-12-04). `dd.MM.yyyy` + `en-US`에서도 ←→는 DOM 순서(일→월→년)로 움직인다. LTR에서 react-aria 3.53.1 `useDatePickerGroup`이 FocusScope의 `focusNext`·`focusPrevious`(DOM 순서)를 쓰기 때문이다. RTL locale은 화면 x좌표로 고르므로 확인하지 않았다. 각 칸의 접근 가능한 이름은 `일, 생일`처럼 locale의 칸 이름 + Field label이다. 서버 렌더와 hydration 첫 화면도 같다. 실제 스크린리더 낭독은 확인하지 않았다.
- 한글 IME: CDP 조합 입력(`ㄱ`→`가` 확정)을 칸에 보내도 값이 바뀌지 않았다(티켓 06). 실제 입력기, iOS VoiceOver에서 세그먼트가 `textbox`로 바뀌는 경우, 실제 스크린리더는 확인하지 않았다.
- 연도·월 화면의 버튼·grid 이름(「연도 고르기」「이전 10년」 등)은 `locale`과 무관하게 한국어다. React Aria에 맞는 번역 문구가 없다. `Intl.DisplayNames`의 `dateTimeField`는 한국어 「년」이라 이름으로 쓰기 어렵다.
- 실제 스크린리더에서 화면 전환 낭독(grid 이름, 제목 `aria-live`)은 확인하지 않았다.

- **막힌 날 프리셋과 요일 정보(사용자 결정 2026-12-04, [티켓 11](../progress/date-picker/issues/11-date-unavailable-preset.md)):** `isDateUnavailable`는 `"weekend"`도 받고, 함수는 날 정보 객체 하나 `DateUnavailableInfo`(`date`·`isWeekend`·`dayOfWeek`)를 받는다. 주말은 `locale`을 따른다(@internationalized/date 3.12.4 `isWeekend`, 금·토 주말 지역 포함). `dayOfWeek`는 locale·주 시작과 무관하게 0 일요일 … 6 토요일이다(`getDayOfWeek(date, locale, "sun")`). 앱이 ISO 문자열을 `new Date(date)`로 읽어 UTC 때문에 하루 밀리는 일을 막는다. 두 번째 인자를 더하는 대신 객체 하나로 바꿔 0.26.0의 `(date: string) => boolean`과 호환되지 않게 했다(사용자 결정 2026-12-04). 필요한 값만 꺼내 쓰고 나중에 값을 더해도 인자 순서가 늘지 않는다. NumberFormatInput `onValueChange`가 객체 하나를 받는 것과 같은 모양이다. 하위 호환 분기는 두지 않는다. 막힌 날·범위 밖 날을 쳤을 때 기본 오류 문구는 붙이지 않는다. React Aria 기본 문구는 `navigator.language`를 따라 `locale`과 어긋나고, 서버 Component인 Field가 안쪽 입력의 문구를 받으려면 Field 공용 구조를 바꿔야 해서다. 문구는 앱이 Field `error`로 준다.
- **기본 오류 문구(사용자 결정 2026-12-04, [티켓 12](../progress/date-picker/issues/12-default-error-message.md)):** 위 항목의 「문구는 앱이 Field `error`로 준다」((C)안)를 (A)안으로 바꾼다. Field 안의 DatePicker는 막힌 날·`min`·`max` 밖 입력에 기본 오류 문구를 Field로 올리고, Field는 앱 `error`가 없을 때 그 문구를 오류 자리에 보인다. 앱 `error`가 이긴다. 문구는 react-stately 3.51.0과 같은 내용의 ko·en을 Tide가 두고 DatePicker `locale`로 고른다(ko 밖은 en). react-stately 사전은 `navigator.language`로만 고르고 package `exports`에 없어서다. 경계 날짜는 `format`대로 적는다. Field는 서버 Component로 남고 루트 `<div>`와 기본 문구 상태만 client(`FieldRoot`)로 옮겼다. 기본 문구가 없는 입력의 서버 HTML은 같다([ADR 0013](0013-field-props-and-context-connection.md) 정정). Field 밖 DatePicker와 `required` 빈 값에는 문구가 없다.
- **폼 라이브러리와 함께 쓰기(2026-12-04, [티켓 13](../progress/date-picker/issues/13-form-library.md)):** Field에 `noDefaultError`를 더해 안쪽 입력의 기본 문구를 끌 수 있게 한다. 문구를 zod 등 앱이 모두 맡을 때, react-hook-form 기본 `mode: "onSubmit"`에서 제출 전에는 기본 문구, 제출 뒤에는 앱 문구로 바뀌는 것을 막는다. 꺼도 입력의 오류 상태와 Field 루트 `data-invalid`는 남는다. 이름은 `default*`가 비제어 초깃값으로 읽혀 `defaultError` 대신 opt-out `no` 접두([ADR 0010](0010-press-scale-opt-out-prop-name.md))를 따랐다. DatePicker `ref`는 그대로 루트 group `<div>`이고, 그 요소의 `focus()`만 첫 칸 포커스로 바꾼다(`useImperativeHandle` + 인스턴스에 `Object.defineProperty`. prototype `focus`가 accessor인 환경에서 대입은 전역 setter로 간다). react-hook-form은 제출 실패 때 `ref.focus()`를 부르는데 group은 포커스를 받지 않아서다. 값이 있어도 첫 칸이다(label 누르기·`required` 빈 값 제출과 같다). 달력 규칙(`min`·`max`·`isDateUnavailable`)은 고르는 것만 막고 쳐 넣은 막힌 날은 `onValueChange`로 앱에 가므로, 제출을 막으려면 같은 규칙을 스키마에도 적는다. 브라우저 검증이 먼저 제출을 막지 않게 `<form noValidate>`를 쓴다.

## 연도·월 화면 (티켓 10)

- **전환:** 날짜 화면 제목 연도 → 연도 화면, 월 → 월 화면. 연도 화면에서 해 → 월 화면, 월 화면에서 달 → 그 달의 날짜 화면. 해를 고른 뒤 월 화면으로 가는 것은 사용자가 참고로 준 한 디자인 시스템의 날짜 picker가 연도 → 월 → 날짜 순으로 내려가는 동작을 따랐다. 월 화면 제목(해)은 연도 화면으로 간다. 연도 화면 제목(`2020-2029`)은 누르는 곳이 아니다. 100년 단위 화면은 두지 않는다(«»와 PageUp/PageDown으로 10년씩 옮긴다).
- **값:** 값이 있으면 해를 고를 때 값의 해만, 달을 고를 때 값의 달만 바꿔 `onValueChange`로 알린다. 일은 유지하되 그 달에 없으면 `CalendarDate.set`이 끝날로 줄인다(@internationalized/date 3.12.4, `2024-01-31` → 2월 → `2024-02-29`). 바뀐 날이 `min`·`max` 밖이면 그 경계 날로 맞추고, `isDateUnavailable`로 막힌 날이면 값은 그대로 두고 화면만 옮긴다(앞 날로 찾아 내려가는 React Aria `setValue` 규칙은 쓰지 않는다). readOnly·disabled면 바꾸지 않는다. 포커스 날도 새 값으로 옮긴다. 화면 흐름(해 → 월 화면, 달 → 날짜 화면)과 달력이 열려 있는 것은 같다.
- **값 경로:** DatePicker에서 날짜 고르기는 `DatePickerState.setDateValue`(값을 넣고 달력을 닫는다)를 쓰지만, 연도·월 화면은 달력을 닫지 않아야 해 `setValue` + `commitValidation`을 쓴다(`setDateValue`에서 닫기만 뺀 것과 같다). Calendar는 이 경로를 `onPickerValueChange`로 따로 받는다. 상태를 거치므로 입력 칸 세그먼트가 바로 바뀌고, 제어 모드는 `onValueChange`를 받은 부모가 `value`를 바꿔야 반영된다. 연도·월 화면이 바꾼 값은 「열린 채 값이 바뀌면 날짜 화면으로 돌아간다」 규칙에서 뺀다.
- **값이 없을 때:** `CalendarState.setFocusedDate`로 보이는 달만 옮기고 값은 만들지 않는다. 포커스 날의 일은 유지하고, 그 달에 없으면 말일로, `min`·`max` 밖이면 `setFocusedDate`가 범위 안으로 맞춘다. 고른 해·달 칸은 값의 해·달이다. 열린 채 칸에 친 값이 바뀌면 날짜 화면으로 돌아간다.
- **막힘:** `min`·`max` 밖 해·달은 `aria-disabled`, 취소선. 묶음 밖 앞뒤 해는 흐린 글자지만 고를 수 있다. 화살표는 범위 밖으로 가지 않는다. 이전·다음 묶음이 모두 범위 밖이면 «»가 막힌다.
- **키보드·포커스:** APG grid 패턴을 직접 따른다(`table role="grid"` > `td role="gridcell"`(`aria-selected`·`aria-disabled`) > `role="button"` 칸, roving tabindex). ←→ 한 칸(RTL이면 반대), ↑↓ 세 칸, PageUp/PageDown 묶음(10년·한 해), Home/End 묶음 처음·끝, Enter·Space 고르기. 화면이 바뀌면 포커스를 보이던 해·달 칸(값이 아닌 포커스 날 기준)으로 옮긴다. Esc는 날짜 화면으로 돌아가고(포커스는 포커스 날 칸) 이벤트를 막아 Popover가 닫히지 않는다.
- **알림:** 화면이 바뀌면 포커스가 grid 칸으로 들어가 grid 이름(「연도, 2020-2029」)과 칸을 읽는다. 포커스가 «» 버튼에 남는 묶음 이동은 제목의 `aria-live="polite"`가 알린다. React Aria `announce`는 공개 export가 아니어서 쓰지 않았다. 달을 골라 날짜 화면으로 돌아가면 포커스가 날짜 칸으로 가 그 날짜 이름을 읽는다.
- **칸 포커스로 열린 상태(non-modal):** 마우스로 제목·칸을 누르면 포커스가 Popover 안으로 옮겨 간다. 그 뒤 날짜를 고르면 포커스는 칸으로 돌아오고, 바깥을 누르면 닫힌다. 퇴장 전환이 없는 환경(reduced motion)에서는 Popover가 닫는 commit에서 빠져 「Popover 안에서 닫혔다」를 알 수 없어 돌아온 포커스로 다시 열리던 문제가 있었다. `useOpenOnFocus`가 `focusin`으로 Popover 안 포커스를 따로 기억해 고쳤다.
- **모양:** 날짜 화면과 같은 폭(요일 칸 7개 = 252px)을 3열로 나눈다. 칸 높이 48px, 칸 사이 4px. 고름·hover·포커스·막힘·forced-colors class는 날짜 칸과 같은 조각을 쓴다. «»는 `ChevronsLeftIcon`·`ChevronsRightIcon`이다.

## Consequences

- 의존성: `@internationalized/date`가 components `dependencies`에 더해진다. browser 테스트(`packages/components/vitest.config.ts`)와 문서 앱(`.storybook/main.ts`)의 사전 번들 목록에도 더한다.
- 앱 번들: DatePicker를 쓰는 앱만 약 43.6KB(gzip) 늘어난다(unbundle 빌드, Tide 연결 코드 제외 측정).
- foundation `focus-field`가 `data-invalid` 오류 판을 갖게 된다. 기존 `aria-invalid` 판은 그대로다.
- Field: 안쪽 입력이 Field context로 「group 입력」임을 알리면 label이 `aria-labelledby` 연결로 바뀐다. 기존 Field 사용처는 그대로다.
- GLOSSARY에 DatePicker를 더하고 Select 항목의 「Picker」 문구를 고친다.
