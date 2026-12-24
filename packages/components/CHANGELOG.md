# @tide-tds/components

## 0.30.0

### 호환되지 않는 변경 (minor)

- [#153](https://github.com/chane81/tide-design-system/pull/153) [`8c23f70`](https://github.com/chane81/tide-design-system/commit/8c23f7068caabed879e7c474846fc422f2c7107d) [@chane81](https://github.com/chane81) - **깨지는 변경:** `NumberFormatInput`에 `name`을 주면 폼에 화면 글자(`"1,234원"`, `"010-1234-5678"`) 대신 포맷을 뺀 값이 제출됩니다. 숫자 모드는 `"1234"`·`"-1234.5"`(소수점은 늘 `.`), 패턴 모드는 앞자리 0을 지킨 `"01012345678"`입니다. 숫자가 없거나 `-`만 친 칸은 빈 글자이고, `required`면 빈 칸처럼 제출을 막습니다(브라우저의 값 없음 문구). 같은 이름으로 화면 글자가 따로 가지 않습니다. 폼을 reset하면 처음 값으로 돌아가고 `onValueChange`로 알립니다.

  제출 값에서 구분자·단위를 지우던 서버 코드는 그대로 동작하지만, 화면 글자 그대로를 기대하던 곳은 바꿔야 합니다. 화면 글자는 `onValueChange`의 `formattedValue`로 받습니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.30.0
  - @tide-design/icons@0.30.0

## 0.29.0

### 호환되지 않는 변경 (minor)

- [#147](https://github.com/chane81/tide-design-system/pull/147) [`b700543`](https://github.com/chane81/tide-design-system/commit/b700543c0f60d2eac5614c9141a6e6cb48076434) [@chane81](https://github.com/chane81) - `Field`에 `noDefaultError`를 더했습니다. 주면 안쪽 입력(`DatePicker`)이 올린 기본 오류 문구를 보이지 않고, 입력의 오류 상태(빨간 테두리, `aria-invalid`)와 앱 `error`는 그대로입니다. react-hook-form·zod처럼 문구를 앱이 모두 맡을 때 씁니다.

  `DatePicker`의 `ref.focus()`가 첫 칸으로 포커스를 옮깁니다. 지금까지는 포커스를 받지 않는 루트 group에 불려 아무 일도 없었습니다. react-hook-form이 제출 실패 때 `ref.focus()`로 오류 입력에 포커스를 줄 수 있습니다. `ref`는 이전처럼 루트 `<div>`입니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.29.0
  - @tide-design/icons@0.29.0

## 0.28.0

### 호환되지 않는 변경 (minor)

- [#145](https://github.com/chane81/tide-design-system/pull/145) [`3502b15`](https://github.com/chane81/tide-design-system/commit/3502b151d7149b472ea2136b96262aa972df818c) [@chane81](https://github.com/chane81) - `Field` 안의 `DatePicker`에 막힌 날(`isDateUnavailable`)이나 `min`·`max` 밖 날짜를 치고 포커스를 옮기면 오류 상태와 함께 기본 오류 문구가 보입니다(「선택한 날짜를 사용할 수 없습니다.」, 「값은 2026-12-01 이후여야 합니다.」). 문구 언어는 `locale`(한국어가 아니면 영어), 날짜는 `format`을 따르고 값을 고치면 사라집니다.

  `Field`는 안쪽 입력이 올린 기본 오류 문구를 `error` 자리에 보입니다. `error`를 주면 그 문구가 이기므로, 이유를 직접 적던 앱은 그대로입니다. 지금까지 `error` 없이 빨간 테두리만 보이던 화면에는 문구가 새로 생깁니다. Field 밖에 둔 `DatePicker`는 이전처럼 오류 상태만 보입니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.28.0
  - @tide-design/icons@0.28.0

## 0.27.0

### 호환되지 않는 변경 (minor)

- [#143](https://github.com/chane81/tide-design-system/pull/143) [`c50b468`](https://github.com/chane81/tide-design-system/commit/c50b4683af1aa46a3341ce0e1b124bb8b5a05a23) [@chane81](https://github.com/chane81) - **깨지는 변경:** `DatePicker`의 `isDateUnavailable` 함수가 날짜 문자열 대신 `{ date, isWeekend, dayOfWeek }` 객체 하나(새 공개 타입 `DateUnavailableInfo`)를 받습니다. `date`는 이전과 같은 ISO `"YYYY-MM-DD"`, `isWeekend`는 `locale` 기준 주말 여부, `dayOfWeek`는 `locale`과 무관하게 0 일요일 … 6 토요일입니다. 날짜 문자열을 `Date`로 바꾸지 않고 요일을 볼 수 있습니다. 이전 형태는 지원하지 않습니다.

  ```tsx
  // 이전
  <DatePicker isDateUnavailable={(date) => holidays.has(date)} />

  // 이후
  <DatePicker isDateUnavailable={({ date }) => holidays.has(date)} />
  ```

  `isDateUnavailable`에 `"weekend"`를 주면 함수 없이 `locale`의 주말(`ko-KR`은 토·일)을 막습니다.

  인자 타입을 `string`으로 적었거나 문자열 메서드·비교에 쓰던 함수는 타입 오류가 납니다. 타입 검사를 하지 않는 JavaScript에서는 오류 없이 모든 날이 열릴 수 있으니 `isDateUnavailable`을 쓰는 곳을 모두 바꾸세요.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.27.0
  - @tide-design/icons@0.27.0

## 0.26.0

### 호환되지 않는 변경 (minor)

- [#130](https://github.com/chane81/tide-design-system/pull/130) [`335d4f2`](https://github.com/chane81/tide-design-system/commit/335d4f21f79026697fd14cb1e00a90e035cb8329) [@chane81](https://github.com/chane81) - 날짜 하나를 고르는 `DatePicker`를 더합니다. 연·월·일 칸에 숫자를 치거나 Popover 달력에서 고릅니다. 입력 칸 어디를 누르거나 칸에 포커스가 들어오면 달력이 함께 열리고 포커스는 칸에 남아 바로 칠 수 있습니다. 달력은 칸 입력이 끝나면 친 날짜로 옮겨 갑니다. 달력 제목의 연도·월을 누르면 10년 묶음·12달 화면에서 해·달을 바로 고를 수 있고, 값이 있으면 고른 해·달이 바로 입력 칸에 들어갑니다(일은 유지하고 그 달에 없으면 끝날로 줄입니다). 달력 아이콘은 장식이고, 키보드로는 칸에서 Alt + ↓를 눌러 달력의 날짜 칸으로 들어갑니다. `value`·`defaultValue`·`onValueChange`·`min`·`max`와 폼 제출 값은 모두 ISO 문자열 `"YYYY-MM-DD"`입니다. `format`(기본 `"yyyy-MM-dd"`)은 칸 순서와 구분자만 바꾸고, `locale`(기본 `"ko-KR"`)은 달력과 스크린리더 문구만 바꿉니다. `Field` 안에 넣으면 `group` 없이 label·설명·오류가 연결되고, group 입력의 label을 누르면 첫 칸으로 포커스가 갑니다.

  날짜 값 처리를 위해 `@internationalized/date`가 `dependencies`에 더해졌습니다. DatePicker를 쓰는 앱만 번들이 늘어납니다.

- [#130](https://github.com/chane81/tide-design-system/pull/130) [`964b60a`](https://github.com/chane81/tide-design-system/commit/964b60a56bb34fc20647bccf4929bddc25728b76) [@chane81](https://github.com/chane81) - `Field` 안의 입력이 스스로 「group 입력」임을 알리면(곧 나올 `DatePicker` 등) `group`을 주지 않아도 label이 `aria-labelledby`로 연결됩니다. 이때 label은 `<label for>` 대신 `id`만 가진 요소가 됩니다. 서버 HTML은 `<label for>`로 그리고 hydration 직후 화면을 칠하기 전에 바뀝니다. `Input`·`Textarea`·`Select`·`Combobox`·`NumberFormatInput`과 `<Field group>`(`CheckboxGroup`·`RadioGroup`)의 동작은 그대로입니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`d36268d`](https://github.com/chane81/tide-design-system/commit/d36268d3e8e6d7e9550b66a6ccf051d2775a8909), [`d5ba385`](https://github.com/chane81/tide-design-system/commit/d5ba385dd5ca6474ca452a125d0ffa9d3c00c64b)]:
  - @tide-design/foundation@0.26.0
  - @tide-design/icons@0.26.0

## 0.25.0

### 호환되지 않는 변경 (minor)

- [#137](https://github.com/chane81/tide-design-system/pull/137) [`6b296ee`](https://github.com/chane81/tide-design-system/commit/6b296ee12f212a59e7d84b3239922ef59c0551d3) [@chane81](https://github.com/chane81) - `NumberFormatInput`(숫자 모드)에 `min`·`max`를 더합니다. `max`를 넘는 양수와 `min`보다 작은 음수는 치는 중에 바로 그 값으로 맞추고, `min`보다 작은 양수와 `max`보다 큰 음수는 칸을 벗어날 때 맞춥니다. 맞춘 값도 `onValueChange`로 알립니다.

  - `allowNegative`가 아니면 `min`을 음수로 주어도 음수를 받지 않습니다.
  - 바깥에서 준 `value`는 범위 밖이어도 맞추지 않고 그대로 보입니다.
  - 이전에는 `min`·`max`가 `<input type="text">` 속성으로 넘어가 아무 일도 하지 않았습니다. 이제 `<input>`에 붙지 않습니다. 패턴 모드(`mask`)는 `min`·`max`를 받지 않습니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.25.0
  - @tide-design/icons@0.25.0

## 0.24.0

### 호환되지 않는 변경 (minor)

- [#127](https://github.com/chane81/tide-design-system/pull/127) [`c96ff6f`](https://github.com/chane81/tide-design-system/commit/c96ff6f977f5da7b41858516941a07a76bcf9d24) [@chane81](https://github.com/chane81) - **깨지는 변경:** `NumberFormatInput`과 `formatNumber`의 `groupStyle`이 묶을 자릿수를 숫자로 받고, **주지 않으면 묶지 않습니다.** 이전 기본값은 천 단위였습니다. `3`은 `1,234,567`, `4`는 `123,4567`이고 다른 양의 정수도 됩니다. 정수 부분만 오른쪽부터 같은 자릿수로 묶습니다.

  **`groupStyle` 없이 천 단위 쉼표를 쓰던 곳은 타입 오류 없이 쉼표만 사라집니다.** 앱에서 `NumberFormatInput`과 `formatNumber`를 쓰는 곳을 직접 찾아 바꿔야 합니다. 패턴 모드(`mask`)는 바꿀 것이 없습니다.

  | 이전                                                               | 바꿀 코드                                | 타입 오류 |
  | ------------------------------------------------------------------ | ---------------------------------------- | --------- |
  | `<NumberFormatInput />`에서 천 단위 쉼표를 씀                      | `<NumberFormatInput groupStyle={3} />`   | **없음**  |
  | `formatNumber(value)`에서 천 단위 쉼표를 씀                        | `formatNumber(value, { groupStyle: 3 })` | **없음**  |
  | `locale`이나 `groupSeparator`만 주고 묶음(입력 칸, `formatNumber`) | `groupStyle`도 함께 줌(천 단위는 `3`)    | **없음**  |
  | `"thousand"`                                                       | `3`                                      | 있음      |
  | `"wan"`                                                            | `4`                                      | 있음      |
  | `"none"`                                                           | `groupStyle`을 지움                      | 있음      |
  | `NumberGroupStyle` 타입                                            | `number`(타입을 제거했습니다)            | 있음      |
  - `0`, 음수, 소수, `NaN`, `Infinity`는 묶지 않습니다.
  - `locale`의 소수점은 `groupStyle`이 없어도 씁니다.
  - 묶지 않을 때도 묶음 구분자와 같은 글자는 소수점으로 받지 않습니다. 예를 들어 `de-DE` 칸에서는 `.`을 무시합니다.

### 기능 추가와 수정 (patch)

- [#128](https://github.com/chane81/tide-design-system/pull/128) [`eb44e5b`](https://github.com/chane81/tide-design-system/commit/eb44e5b86feab03f7d4b34f3f7ad666cac22472d) [@chane81](https://github.com/chane81) - `NumberFormatInput`에서 suffix에 있는 글자를 입력하면 숫자가 사라지던 문제를 고치고, 커서를 숫자 범위 안에만 두게 했습니다.

  - ` USD`처럼 공백이 있는 suffix를 쓰는 칸에 `1 234 567`을 붙여넣으면 `1`만 남았습니다. 이제 `1234567`이 됩니다. `1 234 567 USD`처럼 suffix까지 붙여넣어도 같습니다.
  - 값 중간에서 스페이스나 `U`처럼 suffix에 있는 글자를 치면 뒤 숫자가 지워졌고, 전체를 선택하고 치면 값이 비었습니다. 숫자 끝에서 치면 커서가 suffix 안으로 들어가 다음 숫자가 들어가지 않았습니다. 이제 이런 글자를 무시하고 값과 선택을 그대로 둡니다.
  - ` m2`나 `/100g`처럼 숫자가 든 suffix가 붙여넣은 글자의 앞이나 중간에 있어도 그 숫자를 값에 넣지 않습니다. 예를 들어 ` m2` 칸에 `m2 1234`를 붙여넣으면 `1234`가 됩니다. `m21234`나 `1234100g`처럼 값과 suffix의 숫자가 붙어 구분할 수 없으면 숫자를 남깁니다.
  - **커서가 prefix와 suffix 사이에만 놓입니다.** Home·End·화살표, 클릭, 코드로 옮긴 커서에 모두 적용됩니다. 예를 들어 `12kg`에서 End를 누르고 바로 `34`를 치면 `1234kg`가 됩니다. 이전에는 커서가 `kg` 뒤에 있어 `34`가 들어가지 않았습니다.
    - End를 누르고 Backspace를 누르면 마지막 숫자가 지워집니다. suffix까지 붙여넣은 뒤의 커서는 suffix 없이 붙여넣었을 때와 같은 자리에 놓입니다.
    - 선택은 그대로입니다. 전체를 선택해 복사하면 prefix와 suffix도 복사됩니다.
    - prefix가 있는 음수 칸(`-$ 12`)에서는 커서가 부호 앞으로 가지 않습니다. 숫자 맨 앞에서 Backspace를 한 번 누르면 부호만 지워집니다. Home 뒤의 Delete는 부호가 아니라 숫자를 지웁니다. 두 번 누르면 이전에는 `$ 2`, 이제는 `-$ `가 됩니다.
  - **suffix를 뺀 나머지 숫자는 모두 합칩니다. 가격 범위처럼 값이 여러 개인 글자도 하나가 됩니다.** suffix가 없는 칸과 같습니다. 예를 들어 `원` 칸에 `1000원 ~ 2000원`을 붙여넣으면 이전에는 `1000`, 이제는 `10002000`입니다. `%` 칸의 `10% 20%`는 `10`에서 `1020`이 됩니다.
  - ` m2`처럼 숫자가 든 suffix를 한 글자씩 치면 그 숫자도 값에 들어갑니다. **값이 약 10배가 됩니다.** 빈 칸에 `12 m2`나 `12m2`를 치면 이전에는 `12`, 이제는 `122`입니다. 붙여넣을 때는 값에 들어가지 않습니다.

- 의존성 업데이트 []:
  - @tide-design/foundation@0.24.0
  - @tide-design/icons@0.24.0

## 0.23.0

### 호환되지 않는 변경 (minor)

- [#124](https://github.com/chane81/tide-design-system/pull/124) [`a423423`](https://github.com/chane81/tide-design-system/commit/a4234234a49b9b79a2affd9b08adf88fc2e4c073) [@chane81](https://github.com/chane81) - **입력 동작이 바뀝니다:** `NumberFormatInput`의 입력 처리를 react-number-format에서 Maskito 5.6.1로 바꿨습니다. 공개 props, 타입, `onValueChange({ value, formattedValue, digits })`, `formatNumber`는 그대로지만 치는 동작이 다음처럼 달라집니다.

  - 빠르게 치거나 화면이 바쁠 때 늦게 실행된 커서 보정 때문에 값이 바뀌던 문제(`3.14159` → `314,159.00`, `1 2 ← 9` → `129`)가 없어졌습니다.
  - 소수점은 하나만 받습니다. 기존 점 바로 앞에서 치면 커서만 점 뒤로 옮기고, 다른 위치나 점이 없는 선택 범위에서는 무시합니다. 선택 범위에 기존 점이 있으면 바꿉니다.
  - `fixedDecimalPlaces`는 치는 중에 0을 채우고, 채운 소수 자리에 치면 덮어씁니다(`12|.34`에 `5.9` → `125.94`. 이전에는 `125.93`).
  - 숫자 뒤에서 친 `-`는 무시합니다(`5-1` → `51`). 부호는 숫자 앞에서 칩니다.
  - 구분자 바로 뒤에서 지우기를 누르면 숫자는 그대로 두고 커서만 구분자 앞으로 옮깁니다.
  - `-`만 남은 칸은 칸을 떠나도 그대로이고 `value`는 `null`입니다. 정수 없이 `.`을 치면 `0.`이 됩니다.
  - 한글 조합 글자는 칸에 남지 않고 커서도 제자리에 있습니다. 숫자를 조합으로 보내는 키보드에서는 조합이 끝날 때 한 번 반영하고, 조합 중에는 `onValueChange`를 부르지 않습니다.
  - prefix가 있을 때 전체 선택 뒤 화살표를 누르고 친 숫자가 값을 지우던 문제를 고쳤습니다. 키 이름이 없거나 입력을 취소할 수 없는 키보드에서 fixed 소수점이 지워지던 문제도 고쳤습니다(키보드 흉내로 확인).

  새 의존성 `@maskito/core`·`@maskito/kit`·`@maskito/react`(Apache-2.0)가 들어갑니다. react-number-format은 `formatNumber`에만 남습니다. 실제 휴대폰에서는 확인하지 않았습니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.23.0
  - @tide-design/icons@0.23.0

## 0.22.0

### 호환되지 않는 변경 (minor)

- [#119](https://github.com/chane81/tide-design-system/pull/119) [`c8a99da`](https://github.com/chane81/tide-design-system/commit/c8a99da977f2ed1e8d2985bff7fbe7ce15670bfb) [@chane81](https://github.com/chane81) - **깨지는 변경:** `NumberFormatInput`의 `onValueChange`가 인자 세 개 대신 `{ value, formattedValue, digits }` 객체 하나를 받습니다. 필요한 값만 꺼내 쓸 수 있습니다. 값의 뜻과 부르는 시점은 그대로이고, 이전 형태는 지원하지 않습니다.

  ```tsx
  // 이전
  <NumberFormatInput onValueChange={(value) => setAmount(value)} />
  <NumberFormatInput onValueChange={(_value, _formattedValue, digits) => setPhone(digits)} />

  // 이후
  <NumberFormatInput onValueChange={({ value }) => setAmount(value)} />
  <NumberFormatInput onValueChange={({ digits }) => setPhone(digits)} />
  ```

  인자를 두 개 이상 적은 처리기와 `number | null` 상태의 `onValueChange={setAmount}`는 타입 오류가 납니다. **인자를 하나만 적은 처리기는 타입 오류 없이 객체를 받을 수 있습니다.** `console.log(value)`, `String(value)`(`"[object Object]"`가 됨), `Number(value)`(`NaN`이 됨), `value === null`(항상 `false`), `if (value)`(항상 참)가 그렇습니다. `(...args) => …`도 오류가 나지 않습니다. 타입 검사를 통과해도 `onValueChange`를 쓰는 곳을 모두 확인하세요.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.22.0
  - @tide-design/icons@0.22.0

## 0.21.0

### 호환되지 않는 변경 (minor)

- [#114](https://github.com/chane81/tide-design-system/pull/114) [`1413629`](https://github.com/chane81/tide-design-system/commit/141362951e8b556d36142bcd515d0e7a5190ebad) [@chane81](https://github.com/chane81) - **깨지는 변경:** `Input`의 `type`에서 `"number"`를 뺐습니다. `<Input type="number">`는 타입 오류입니다. 숫자는 `NumberFormatInput`을 씁니다. `type`은 이제 이름 있는 네이티브 type(`text`, `email`, `date` 등)만 받고, 임의 문자열은 받지 않습니다.

- [#114](https://github.com/chane81/tide-design-system/pull/114) [`7fb919a`](https://github.com/chane81/tide-design-system/commit/7fb919ad8f56071bbc39cd8ec9d5bec3ebf22ed0) [@chane81](https://github.com/chane81) - 숫자 입력 Component `NumberFormatInput`을 추가했습니다. 칠 때 바로 천 단위 구분자를 넣고, `prefix`·`suffix`·소수 자릿수·음수, 만 단위 묶음(`groupStyle="wan"`), locale 구분자를 고를 수 있습니다. `mask`를 주면 전화번호·카드번호 같은 틀에 숫자를 채우고, 배열로 주면 자릿수에 맞는 틀을 고릅니다. 값은 `onValueChange(value, formattedValue, digits)`로 받습니다. 한글 IME 조합 글자는 칸에 남지 않습니다. 같은 옵션으로 글자만 만드는 `formatNumber`도 추가했습니다. 새 의존성 `react-number-format`이 들어갑니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.21.0
  - @tide-design/icons@0.21.0

## 0.20.0

### 호환되지 않는 변경 (minor)

- [#111](https://github.com/chane81/tide-design-system/pull/111) [`9eefe16`](https://github.com/chane81/tide-design-system/commit/9eefe169c0e802491d1c91d3d17b5c2e147e52c7) [@chane81](https://github.com/chane81) - Checkbox에 `shape` prop을 추가했습니다. `circle`은 원 모양이고 체크 전에도 회색 체크가 보입니다. 기본값은 `square`입니다.

### 기능 추가와 수정 (patch)

- [#111](https://github.com/chane81/tide-design-system/pull/111) [`6e73fdf`](https://github.com/chane81/tide-design-system/commit/6e73fdf6d050f4bc9696f13439bb09fbbc128d8b) [@chane81](https://github.com/chane81) - Checkbox 체크 전 상자에 hover·누름 바탕을 칠하지 않습니다. 체크·indeterminate 상자의 hover·누름 색은 그대로입니다.

- [#111](https://github.com/chane81/tide-design-system/pull/111) [`9396db4`](https://github.com/chane81/tide-design-system/commit/9396db4d62bcf84e71ecf7ed8debfc68269b2da4) [@chane81](https://github.com/chane81) - Checkbox·Radio label을 두 번 눌러도 글자가 선택되지 않습니다.
- 의존성 업데이트 []:
  - @tide-design/foundation@0.20.0
  - @tide-design/icons@0.20.0

## 0.19.0

### 호환되지 않는 변경 (minor)

- [#107](https://github.com/chane81/tide-design-system/pull/107) [`a53a461`](https://github.com/chane81/tide-design-system/commit/a53a4615c3461833ce84c99fedf2498776bd8cb3) [@chane81](https://github.com/chane81) - **Breaking:** 공개 Component `Typography`와 `TypographyProps`, `TypographyOwnProps`를 제거한다. 시맨틱 태그에 텍스트 스타일 class를 붙여 쓴다. 제목 단계는 문서 구조로, 크기는 class로 고른다. `text-*` class와 `TextStyleName`은 그대로다.

  이전 방법: `<Typography variant="heading-lg">제목</Typography>` → `<h2 className="text-heading-lg">제목</h2>`

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.19.0
  - @tide-design/icons@0.19.0

## 0.18.3

### 기능 추가와 수정 (patch)

- [#105](https://github.com/chane81/tide-design-system/pull/105) [`d293816`](https://github.com/chane81/tide-design-system/commit/d2938162fff6c28b75a62a3cc3ea3a32d1fa6bc0) [@chane81](https://github.com/chane81) - Accordion 트리거에 마우스를 올릴 때 배경 색과 chevron 색이 목록 항목처럼 짧게(150ms) 바뀐다. 움직임 줄이기에서도 같다.

- [#103](https://github.com/chane81/tide-design-system/pull/103) [`d5a864f`](https://github.com/chane81/tide-design-system/commit/d5a864fc4441f65f5b0077aadd82d2549821f788) [@chane81](https://github.com/chane81) - Table 본문 행에 마우스를 올릴 때 배경 색이, Tabs 탭에 마우스를 올리거나 탭을 고를 때 글자 색이 목록 항목처럼 짧게(150ms) 바뀐다. 움직임 줄이기에서도 같다.
- 의존성 업데이트 []:
  - @tide-design/foundation@0.18.3
  - @tide-design/icons@0.18.3

## 0.18.2

### 기능 추가와 수정 (patch)

- [#100](https://github.com/chane81/tide-design-system/pull/100) [`2731166`](https://github.com/chane81/tide-design-system/commit/27311668ecea44f76d9f9e72ac829fa3b142be05) [@chane81](https://github.com/chane81) - Menu 항목, Select·Combobox 옵션에 마우스를 올리거나 키보드로 옮길 때 위치 표시(highlight)의 글자·배경 색이 짧게(150ms) 바뀐다. 움직임 줄이기에서도 같다.

- [#100](https://github.com/chane81/tide-design-system/pull/100) [`f045a52`](https://github.com/chane81/tide-design-system/commit/f045a524c23f5357028a848476a8adc0c9f1e6a6) [@chane81](https://github.com/chane81) - Menu·Select·Combobox 목록의 항목 사이를 2px 띄워 위치(highlight) 배경과 선택 배경이 맞닿지 않게 했다. 구분선과 항목 사이는 전과 같이 4px다.

- [#100](https://github.com/chane81/tide-design-system/pull/100) [`1a6606f`](https://github.com/chane81/tide-design-system/commit/1a6606f8e5d9084297bf53fcbff5c5aba577180a) [@chane81](https://github.com/chane81) - Menu·Select·Combobox 목록이 열릴 때 짧게(150ms) 나타난다. opacity가 0에서 1로 바뀌고 트리거 쪽 2px에서 미끄러져 들어온다(blur 없음). 움직임 줄이기에서는 이동 없이 opacity만 바뀐다. Tooltip은 그대로다.

- [#100](https://github.com/chane81/tide-design-system/pull/100) [`4035aaa`](https://github.com/chane81/tide-design-system/commit/4035aaa22384f824dde473d94cdfcd6b49e75e02) [@chane81](https://github.com/chane81) - Select 트리거에 마우스를 올리면 손모양 커서(`cursor-pointer`)가 나온다. 비활성일 때는 그대로 `not-allowed`다.
- 의존성 업데이트 []:
  - @tide-design/foundation@0.18.2
  - @tide-design/icons@0.18.2

## 0.18.1

### 기능 추가와 수정 (patch)

- [#98](https://github.com/chane81/tide-design-system/pull/98) [`efafcee`](https://github.com/chane81/tide-design-system/commit/efafcee413694e6a195d14b9be046c408e5e07b0) [@chane81](https://github.com/chane81) - `DialogHeader`를 추가합니다. 제목이나 입력과 닫기 버튼을 한 줄에 놓고 `align`(`start`·`center`)으로 세로 정렬을 고릅니다. 쓰지 않는 Dialog는 그대로입니다.
- 의존성 업데이트 []:
  - @tide-design/foundation@0.18.1
  - @tide-design/icons@0.18.1

## 0.18.0

### 호환되지 않는 변경 (minor)

- [#89](https://github.com/chane81/tide-design-system/pull/89) [`ab19d2b`](https://github.com/chane81/tide-design-system/commit/ab19d2b4ac76c4fb47e48922230019f61cb837b4) [@chane81](https://github.com/chane81) - Checkbox·Radio를 고를 때 움직임을 더했다.

  - Checkbox를 체크하면 상자 채움이 0.7배에서 커지며 차고(150ms), 채움이 찬 뒤 체크 표시가 시작점에서 끝점으로 그려진다(150ms). indeterminate 가로줄도 같다. 해제하면 지연 없이 150ms 동안 거꾸로 지워지고 채움도 줄며 사라진다.
  - Radio를 고르면 점이 가운데에서 살짝 넘쳤다가 자리 잡으며 나타나고(300ms), 앞 점은 150ms 동안 줄며 사라진다.
  - 처음 렌더할 때 이미 선택된 상자·원은 움직이지 않는다. 누르거나 올려도 상자·원 크기는 변하지 않는다.
  - 움직임 줄이기(`prefers-reduced-motion: reduce`)에서는 opacity만 바뀐다.
  - Checkbox 표시는 `@tide-design/icons` 아이콘 대신 같은 모양의 전용 SVG로 그린다. 체크된 상자의 채움은 input 바탕 대신 겹친 레이어(`data-fill`)가 그린다(forced-colors 제외).
  - Checkbox 체크·가로줄의 선 두께를 3px에서 2px로 줄였다. 아이콘 기본(1.5px)보다 한 단계 굵어 채운 상자 안에서도 보인다.

- [#90](https://github.com/chane81/tide-design-system/pull/90) [`61fe005`](https://github.com/chane81/tide-design-system/commit/61fe005b46002af45a8bcced508b25034a928292) [@chane81](https://github.com/chane81) - Tabs의 고른 표시가 탭을 바꾸면 이전 탭에서 새 탭으로 미끄러진다(300ms, ease-out). 누름과 키보드(화살표, Home·End)가 같게 움직이고, 움직임 줄이기에서는 바로 옮겨진다.

  - `Tabs`에 `shape` prop을 더했다. `underline`(기본값)은 지금 밑줄 모양이고, `box`는 옅은 탭 목록 바탕 위에 고른 탭을 둥근 사각형 바탕으로 보인다. 루트에 `data-shape`가 붙는다.
  - 처음 그릴 때, 탭 글자·창 크기가 바뀔 때, 숨었다가 보일 때는 움직이지 않고 바로 놓인다.
  - `TabList` 안에 고른 표시 요소(`aria-hidden` span) 하나가 탭 앞에 생긴다.
  - foundation: 새 Semantic Token `bg-inset`(`--tide-bg-inset`, light gray-50 / dark gray-900)을 더했다. 표면보다 한 단계 들어간 바탕이고, 안에 표시가 떠 있는 곳(`box` 모양 Tabs 탭 목록)에 쓴다. 대비 쌍 `text-default`·`text-muted`·`text-primary` × `bg-inset`(4.5:1), `border-primary` × `bg-inset`(3:1)을 등록했다.
  - 조상에 transform scale·zoom이 있어도(Dialog 등장 등) 고른 표시가 탭 자리에 맞게 놓인다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`61fe005`](https://github.com/chane81/tide-design-system/commit/61fe005b46002af45a8bcced508b25034a928292)]:
  - @tide-design/foundation@0.18.0
  - @tide-design/icons@0.18.0

## 0.17.0

### 호환되지 않는 변경 (minor)

- [#87](https://github.com/chane81/tide-design-system/pull/87) [`ea63843`](https://github.com/chane81/tide-design-system/commit/ea63843b390e1a8265c97e1f2445aa22c6969272) [@chane81](https://github.com/chane81) - 아이콘 기본 선 두께(`strokeWidth`)를 2에서 1.5로 바꿨다. 렌더 기준이라 크기와 상관없이 화면에서 1.5px로 그려진다.

  - `strokeWidth`를 넘기지 않는 아이콘과 Component 안 아이콘(Button·Select·Combobox·Alert·Dialog 닫기 등)이 모두 얇아진다.
  - 전 두께가 필요하면 `strokeWidth={2}`를 넘긴다. 굵은 글자 옆처럼 강조할 때, 14px 같은 작은 아이콘이 흐려 보일 때 고른다.
  - Checkbox 체크·대시(3)와 Spinner(2px)는 그대로다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`ea63843`](https://github.com/chane81/tide-design-system/commit/ea63843b390e1a8265c97e1f2445aa22c6969272)]:
  - @tide-design/icons@0.17.0
  - @tide-design/foundation@0.17.0

## 0.16.0

### 호환되지 않는 변경 (minor)

- [#84](https://github.com/chane81/tide-design-system/pull/84) [`f028160`](https://github.com/chane81/tide-design-system/commit/f0281609a05f7df9f3d46e0951e7a5aa7428daf7) [@chane81](https://github.com/chane81) - `Badge`에 `shape` prop을 더했다. `rounded`(기본값, 지금 모양 그대로)와 `pill`(양끝이 둥근 알약 모양) 중에서 고른다. 기존 코드는 고칠 것이 없다.

  - `pill`은 좌우 여백이 한 단계 넓다(`sm` 8px, `md` 10px). 높이·글자는 같다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 []:
  - @tide-design/foundation@0.16.0
  - @tide-design/icons@0.16.0

## 0.15.0

### 호환되지 않는 변경 (minor)

- [#79](https://github.com/chane81/tide-design-system/pull/79) [`a773216`](https://github.com/chane81/tide-design-system/commit/a77321648ee2bf752b09289a924200aee1c6e36b) [@chane81](https://github.com/chane81) - 고른 `Radio`를 원 전체를 채우는 대신 canvas 바탕 + 2px accent 테두리 + 가운데 점(`md` 10px, `sm` 8px)으로 그린다(ADR 0035). props와 class 이름은 그대로라 코드는 고칠 것이 없다.

  - hover·누름은 바탕만 accent subtle·subtle-active가 되고 테두리·점 색은 그대로다. 오류면 테두리와 점이 모두 danger이고 hover·누름 바탕도 danger subtle 계열이다. 비활성이면 회색이다. forced-colors에서는 테두리·점이 `Highlight`다.
  - 버그 수정: 아무것도 고르지 않은 라디오 묶음(모든 radio가 `:indeterminate`)에서 Checkbox용 indeterminate 모양이 걸려 원이 모두 accent로 차던 문제를 고쳤다. 이제 회색 테두리의 빈 원이다.
  - 오류(`invalid`) `Checkbox`가 체크·indeterminate면 채움도 `Checkbox` 색 대신 danger solid(hover·누름 danger solid-hover·solid-active)이고 표시는 흰색이다. 오류가 아닌 `Checkbox` 모양은 그대로다.
  - 대비 쌍에 `border-<Role> × bg-<Role>-subtle-active`(3:1)를 더했다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`a773216`](https://github.com/chane81/tide-design-system/commit/a77321648ee2bf752b09289a924200aee1c6e36b)]:
  - @tide-design/foundation@0.15.0
  - @tide-design/icons@0.15.0

## 0.14.0

### 호환되지 않는 변경 (minor)

- [#78](https://github.com/chane81/tide-design-system/pull/78) [`2876342`](https://github.com/chane81/tide-design-system/commit/287634235dd14ac1a0f52066d78205d5d82e8838) [@chane81](https://github.com/chane81) - `focus-ring`에 요소에 붙은 2px 링을 더해 테두리 없는 요소의 포커스 표시도 표면과 3:1 이상이 되게 했다(ADR 0034). 모양이 바뀌는 변경이다.

  - `focus-ring`: 요소에 붙은 2px 링(accent `border`, light 600 / dark 400단계) + 그 바깥 3px halo(accent `subtle-border`)를 그린다. 퍼짐이 3px에서 5px가 됐다. primary 링 × 표면은 light 4.70:1, dark 5.57:1이다(이전 halo만일 때 1.46:1).
  - 바탕이 accent `solid`인 요소에 `focus-ring`을 직접 썼다면 `focus-visible:inset-ring-2 focus-visible:inset-ring-(color:--tide-bg-canvas)`를 함께 붙인다. 링이 바탕과 같은 색이라 안쪽 canvas 2px 틈이 있어야 떨어져 보인다. Button·IconButton `solid`와 켜진 Switch는 Component가 붙인다.
  - 여러 줄로 나뉜 링크도 줄마다 링을 닫는다(`box-decoration-break: clone`).
  - Alert 닫기 버튼의 링은 파스텔 글자 색(on-subtle)이라 subtle 바탕과 4.5:1 이상이다.
  - `focus-field`, `--tide-focus-ring-width`(3px), 포커스 색 규칙, forced-colors 동작은 그대로다. 대비 쌍에 `border-<Role> × bg-<Role>-subtle`(3:1)을 더했다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`2876342`](https://github.com/chane81/tide-design-system/commit/287634235dd14ac1a0f52066d78205d5d82e8838)]:
  - @tide-design/foundation@0.14.0
  - @tide-design/icons@0.14.0

## 0.13.0

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`1ab4621`](https://github.com/chane81/tide-design-system/commit/1ab46216a148d97124b762766249ad9ac8acb77d)]:
  - @tide-design/foundation@0.13.0
  - @tide-design/icons@0.13.0

## 0.12.0

### 호환되지 않는 변경 (minor)

- [#74](https://github.com/chane81/tide-design-system/pull/74) [`3a86124`](https://github.com/chane81/tide-design-system/commit/3a86124807e6a00625695319438e1c77855bcea5) [@chane81](https://github.com/chane81) - blue 스케일을 다시 만들었다. 앵커 blue-500이 `#3183f5`에서 `#148cfc`로 바뀌고, 50~950 모든 단계가 더 선명한 파랑이 된다. `primary` Role의 solid(600 `#1e7bd8`)·글자·테두리·포커스 링과 파스텔 바탕도 함께 바뀐다. Token 이름과 Utility class는 그대로다.

- [#75](https://github.com/chane81/tide-design-system/pull/75) [`5d8e512`](https://github.com/chane81/tide-design-system/commit/5d8e51292c0b15e9ab56e20da3f1ecbcfd8e4c1c) [@chane81](https://github.com/chane81) - 포커스 표시를 간격 없는 3px halo 하나로 통일했다(ADR 0032). 깨지는 변경이 있다.

  - `focus-ring`: outline 2px + offset 2px 대신 요소 바깥 3px halo만 그린다. 테두리 색은 바꾸지 않는다.
  - `focus-field`: inset 1px 대신 테두리(1px 그대로)를 포커스 테두리 색으로 바꾸고 3px halo를 그린다. 오류 입력창(`aria-invalid="true"`)은 테두리 `border-danger`, halo `border-danger-subtle`이다.
  - 포커스 색은 요소의 색(accent)을 따른다. halo는 accent `subtle-border`(200 / dark 800단계), 테두리는 accent `border`(600 / dark 400단계)다. `data-color`가 없으면 Theme 기본 accent(primary)다. 새 Token은 없다.
  - `--tide-focus-ring-width`가 2px에서 3px가 됐다. `--tide-focus-ring-offset`과 `focusRing.offset`을 지웠다.
  - halo는 표면과 3:1에 못 미친다(light 약 1.5:1). 파스텔 테두리 대비 제외 이유에 halo를 덧붙였다.
  - halo는 Tailwind ring 자리에 그려 `shadow-*`와 함께 써도 그림자가 남는다. forced-colors에서는 투명 outline이 시스템 색으로 그려진다.
  - Checkbox·Radio는 `focus-field`로 바뀌어 포커스 중에 상자 테두리가 accent 색(오류면 빨강)이 된다. Button·IconButton은 `outline`만 `focus-field`이고 나머지 variant는 halo만 보인다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`3a86124`](https://github.com/chane81/tide-design-system/commit/3a86124807e6a00625695319438e1c77855bcea5), [`5d8e512`](https://github.com/chane81/tide-design-system/commit/5d8e51292c0b15e9ab56e20da3f1ecbcfd8e4c1c)]:
  - @tide-design/foundation@0.12.0
  - @tide-design/icons@0.12.0

## 0.11.5

### 기능 추가와 수정 (patch)

- [#72](https://github.com/chane81/tide-design-system/pull/72) [`c240ceb`](https://github.com/chane81/tide-design-system/commit/c240ceb47f61e7887733ab9c523c3909a081322b) [@chane81](https://github.com/chane81) - 공개 Props마다 Tide props만 담은 `XxxOwnProps` 타입(예: `ButtonOwnProps`, `IconOwnProps`)을 더했다. Component에 마우스를 올리면 JSDoc에 Tide props 이름 목록이 보인다. 기존 `XxxProps`가 받는 props는 그대로다.
- 의존성 업데이트 [[`c240ceb`](https://github.com/chane81/tide-design-system/commit/c240ceb47f61e7887733ab9c523c3909a081322b)]:
  - @tide-design/icons@0.11.5
  - @tide-design/foundation@0.11.5

## 0.11.4

### 기능 추가와 수정 (patch)

- [#69](https://github.com/chane81/tide-design-system/pull/69) [`5ae6d81`](https://github.com/chane81/tide-design-system/commit/5ae6d810a0a8c884ba0928b65d133109b1d83232) [@chane81](https://github.com/chane81) - npm 검색에 걸리도록 세 패키지 `package.json`에 `keywords`를 더했다. 배포 코드 변경은 없다.
- 의존성 업데이트 [[`5ae6d81`](https://github.com/chane81/tide-design-system/commit/5ae6d810a0a8c884ba0928b65d133109b1d83232)]:
  - @tide-design/foundation@0.11.4
  - @tide-design/icons@0.11.4

## 0.11.3

### 기능 추가와 수정 (patch)

- [#62](https://github.com/chane81/tide-design-system/pull/62) [`d1a99ea`](https://github.com/chane81/tide-design-system/commit/d1a99eae3025dde0c43252ac39f9a726e77bd7f6) [@chane81](https://github.com/chane81) - 내부 모듈·테스트 helper·패키지 설정의 주석을 주석 규칙에 맞게 줄였다. 공개 타입 JSDoc(`Size`·`FillVariant`)이 짧아졌고 동작과 공개 API는 그대로다.

- [#64](https://github.com/chane81/tide-design-system/pull/64) [`edba424`](https://github.com/chane81/tide-design-system/commit/edba424aab08a4a5789c042179445e7de4d3a544) [@chane81](https://github.com/chane81) - 공개 Component의 주석과 props JSDoc을 짧게 다듬었다. d.ts의 설명 문구만 바뀌고 동작과 공개 API는 그대로다.

- [#59](https://github.com/chane81/tide-design-system/pull/59) [`1cba8b7`](https://github.com/chane81/tide-design-system/commit/1cba8b746955c959f62103b6f72e16ab17112349) [@chane81](https://github.com/chane81) - 소스의 상대 import에서 확장자(`.ts`/`.tsx`)를 뺐다(tsconfig `moduleResolution: "bundler"`). 배포 결과물(JS·d.ts)은 변경 전과 같아 동작과 공개 API는 그대로다.
- 의존성 업데이트 [[`f6849f8`](https://github.com/chane81/tide-design-system/commit/f6849f8688cc4fd073b73c3806c0ea37d3190cfc), [`1cba8b7`](https://github.com/chane81/tide-design-system/commit/1cba8b746955c959f62103b6f72e16ab17112349)]:
  - @tide-design/foundation@0.11.3
  - @tide-design/icons@0.11.3

## 0.11.2

### 기능 추가와 수정 (patch)

- [#58](https://github.com/chane81/tide-design-system/pull/58) [`a871bce`](https://github.com/chane81/tide-design-system/commit/a871bce14db131018dca0744fbc2c13721514a49) [@chane81](https://github.com/chane81) - 소스에서 `return` 앞에 빈 줄을 넣었다(lint 규칙 `padding-line-between-statements`). 빈 줄만 바뀌어 동작과 공개 API는 그대로다.

- [#53](https://github.com/chane81/tide-design-system/pull/53) [`691d055`](https://github.com/chane81/tide-design-system/commit/691d055371d8e65c822741ad2744ef4a11543277) [@chane81](https://github.com/chane81) - 공개 Component를 Component마다 폴더 하나(`Button/Button.js` 등)로 옮기고, 여러 Component가 함께 쓰는 비공개 코드(`components`·`hooks`·`libs`·`constants`)를 `_internal/` 아래로 모았다. `dist` 안 파일 배치가 바뀌었지만 공개 import 경로(`@tide-design/components`, `@tide-design/components/styles.css`)와 export 이름, Component 동작은 그대로다.

- [#57](https://github.com/chane81/tide-design-system/pull/57) [`2d69eac`](https://github.com/chane81/tide-design-system/commit/2d69eacdd07a6e78bc29a79f206ff6236ccec24f) [@chane81](https://github.com/chane81) - 여러 Component가 한 파일에 있던 곳(Menu, Dialog, Select, Combobox, Tabs, Accordion, Tooltip, Popover, Toast, Tag, Table, Breadcrumb, Pagination, Button)을 파일 하나에 Component 하나로 나눴다. 하위 Component는 `<C>/components/`, Context는 `<C>/hooks/`, class는 `<C>/constants/`로 갔다. `dist` 안 파일 배치가 바뀌었지만 공개 import 경로와 export 이름, Component 동작은 그대로다.
- 의존성 업데이트 [[`a871bce`](https://github.com/chane81/tide-design-system/commit/a871bce14db131018dca0744fbc2c13721514a49)]:
  - @tide-design/foundation@0.11.2
  - @tide-design/icons@0.11.2

## 0.11.1

### 기능 추가와 수정 (patch)

- [#50](https://github.com/chane81/tide-design-system/pull/50) [`160561b`](https://github.com/chane81/tide-design-system/commit/160561bc76a6da30d6cbab74d7921ca2d5af85b0) [@chane81](https://github.com/chane81) - 내부 모듈을 `components`·`hooks`·`libs`·`constants` 폴더로 나눠 옮겼다. `dist` 안 내부 파일 배치와 이름이 바뀌었지만 공개 import 경로(`@tide-design/components`, `@tide-design/components/styles.css`)와 export 이름, Component 동작은 그대로다.
- 의존성 업데이트 [[`cc3b73a`](https://github.com/chane81/tide-design-system/commit/cc3b73a108c88f1713ccab84a61236fcdd951ed1)]:
  - @tide-design/foundation@0.11.1
  - @tide-design/icons@0.11.1

## 0.11.0

### 호환되지 않는 변경 (minor)

- [#45](https://github.com/chane81/tide-design-system/pull/45) [`495e135`](https://github.com/chane81/tide-design-system/commit/495e135327108dd2c401edf99bb771e2327f0894) [@chane81](https://github.com/chane81) - npm 패키지 이름을 `@tide-tds/*`에서 `@tide-design/*`로 바꿨다. 옛 패키지를 지우고 새 이름으로 설치한 뒤, import와 CSS `@import` 경로의 `@tide-tds/`를 `@tide-design/`로 바꾼다.

  ```sh
  pnpm remove @tide-tds/components @tide-tds/icons
  pnpm add @tide-design/components @tide-design/icons
  ```

  ```css
  @import "@tide-design/components/styles.css";
  ```

  CSS 변수(`--tide-*`), Utility class, Component와 props 이름은 그대로다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`495e135`](https://github.com/chane81/tide-design-system/commit/495e135327108dd2c401edf99bb771e2327f0894)]:
  - @tide-design/foundation@0.11.0
  - @tide-design/icons@0.11.0

## 0.10.0

### 호환되지 않는 변경 (minor)

- [#34](https://github.com/chane81/tide-design-system/pull/34) [`a02f2cf`](https://github.com/chane81/tide-design-system/commit/a02f2cf9ea442976cb3b345b8ead1e0a5001f2df) [@chane81](https://github.com/chane81) - 오류 입력창(`aria-invalid="true"`)의 포커스 표시를 오류 색으로 바꿨다(ADR 0026). 포커스 중에는 border와 inset 1px를 둘 다 `border-danger`로 그려 1px → 2px 빨강이 된다. 빨간 border 안쪽에 파란 포커스 inset이 겹쳐 보이던 문제(특히 `focus-field`를 variant 없이 쓸 때)가 없어진다. Input·Textarea·Select·Combobox가 함께 바뀐다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`a02f2cf`](https://github.com/chane81/tide-design-system/commit/a02f2cf9ea442976cb3b345b8ead1e0a5001f2df)]:
  - @tide-tds/foundation@0.10.0
  - @tide-tds/icons@0.10.0

## 0.9.1

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`115a8e6`](https://github.com/chane81/tide-design-system/commit/115a8e63748d6979a971b4fb5d7197fc56936b70)]:
  - @tide-tds/foundation@0.9.1
  - @tide-tds/icons@0.9.1

## 0.9.0

### 호환되지 않는 변경 (minor)

- [#30](https://github.com/chane81/tide-design-system/pull/30) [`143de89`](https://github.com/chane81/tide-design-system/commit/143de894fbe3ceb70fafa003bfb058938c4f8d28) [@chane81](https://github.com/chane81) - Button·IconButton `outline`·`ghost`의 호버·누름을 같은 색 파스텔로 채운다(ADR 0025). 호버는 `faint`, 누름은 `subtle`이고 글자 색은 그대로다. `neutral`만 지금처럼 색 없이 덮는다(`bg-hover`·`bg-active`). 대비 쌍에 `text × faint`(4.5:1)를 더하고 쓰지 않게 된 Role 글자 × `bg-hover`·`bg-active`를 지웠다. 앱 계열(`tide-color build`)도 `text × faint`를 4.5:1로 검사한다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`143de89`](https://github.com/chane81/tide-design-system/commit/143de894fbe3ceb70fafa003bfb058938c4f8d28)]:
  - @tide-tds/foundation@0.9.0
  - @tide-tds/icons@0.9.0

## 0.8.0

### 호환되지 않는 변경 (minor)

- [#27](https://github.com/chane81/tide-design-system/pull/27) [`e05449d`](https://github.com/chane81/tide-design-system/commit/e05449df9039d0c3b3ed2969cd7832e33d795e54) [@chane81](https://github.com/chane81) - 조작 요소 글자 크기를 맞췄다(ADR 0024).

  - `sm`의 글자를 12px(`label-sm`)에서 14px(`label-md`)로 올렸다. Button `sm`, Input·Select·Combobox `sm`, Textarea `sm`(`caption` → `body-sm`)이 해당한다. 높이·padding·아이콘 크기는 그대로이고, `sm` 버튼은 글자 폭만큼 넓어진다. `xs`는 12px 그대로다.
  - Switch 라벨을 Checkbox·Radio와 같은 `body-sm`/`body-md`/`body-lg`(보통 굵기)로 바꿨다. md 라벨은 14px에서 16px로 커진다.
  - Menu·Select·Combobox 목록 항목을 `body-md`(높이 36px)에서 `body-sm`(높이 32px)으로 바꿔 트리거 글자 크기와 맞췄다.

- [#28](https://github.com/chane81/tide-design-system/pull/28) [`4662ed6`](https://github.com/chane81/tide-design-system/commit/4662ed6c8c1e80d0773d0e0a6c252c8d4c29b599) [@chane81](https://github.com/chane81) - solid를 덜 진하게 바꿨다. 모든 색 계열의 600 단계를 이전 값에서 OKLCH 밝기 +0.03, 채도 ×0.85(상한 0.12)로 옮겼고 색상은 그대로다(blue-600 `#3c70bb` → `#4e7aba` 등). `solid`·`solid-hover`·`solid-active`, light `border`·`outline-focus`가 함께 밝아진다. solid 위 흰 글자 대비는 4.18~4.62:1로 solid 위 글자 하한 4:1(ADR 0023)을 지킨다. `text-muted`(light)는 gray-600이 흰 표면 위 4.5:1에 못 미쳐 gray-700으로 옮겼다. Token 이름은 그대로라 코드는 깨지지 않지만 화면 색이 바뀐다.

### 기능 추가와 수정 (patch)

- [#27](https://github.com/chane81/tide-design-system/pull/27) [`5eeee3e`](https://github.com/chane81/tide-design-system/commit/5eeee3e6f9a59b5a8bee4ac58dc188c388f103fe) [@chane81](https://github.com/chane81) - 입력창(Input·Textarea·Select·Combobox)을 클릭하면 outline이 잠깐 보였다 사라지던 문제를 고쳤다. `focus-field`가 평소에도 투명 outline을 두어 `transition-colors`가 outline 색을 글자색에서 투명으로 150ms 동안 전환했다. 이제 평소에는 outline이 없고, 투명 outline은 forced-colors(고대비) 모드에서만 둔다.
- 의존성 업데이트 [[`5eeee3e`](https://github.com/chane81/tide-design-system/commit/5eeee3e6f9a59b5a8bee4ac58dc188c388f103fe), [`4662ed6`](https://github.com/chane81/tide-design-system/commit/4662ed6c8c1e80d0773d0e0a6c252c8d4c29b599)]:
  - @tide-tds/foundation@0.8.0
  - @tide-tds/icons@0.8.0

## 0.7.0

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`94fa278`](https://github.com/chane81/tide-design-system/commit/94fa2781c885a5380d0ef93086b997e0e9810abd)]:
  - @tide-tds/foundation@0.7.0
  - @tide-tds/icons@0.7.0

## 0.6.0

### 호환되지 않는 변경 (minor)

- [#20](https://github.com/chane81/tide-design-system/pull/20) [`ffb1b06`](https://github.com/chane81/tide-design-system/commit/ffb1b06ce2e056347a7fdc8ddfc043a2ec7e21f6) [@chane81](https://github.com/chane81) - Component가 파스텔 글자·테두리와 색 없는 호버를 씁니다(ADR 0022).

  - Badge: `subtle`은 파스텔 글자(`text-accent-on-subtle`)와 파스텔 테두리(`border-accent-subtle`)를 씁니다. 가장 옅은 바탕의 `variant="faint"`를 더했습니다(테두리 없음). `faint`는 Badge에만 있습니다.
  - Tag는 파스텔 글자와 테두리, Avatar fallback은 파스텔 글자를 씁니다.
  - Alert는 글자·아이콘이 파스텔 글자, 테두리가 파스텔 테두리입니다. 닫기 버튼은 파스텔 글자에 같은 색의 subtle 호버·누름 바탕입니다.
  - Button·IconButton: `subtle`의 글자는 파스텔 글자입니다. `outline`·`ghost`의 호버·누름은 색 없이 덮는 `bg-hover`·`bg-active`입니다(글자는 그대로 Role 색).
  - Menu·Select·Combobox 항목, Table 행, Accordion 트리거의 호버는 `bg-hover`입니다. highlight와 고른 옵션의 바탕은 그대로입니다.
  - Toast의 닫기·액션 버튼은 Toast의 `color`와 관계없이 `neutral`입니다. raised 표면 위에서 Role 색 글자가 호버·누름 바탕에 대해 대비 기준을 넘지 못해서입니다. 상태 아이콘은 그대로 Role 색입니다.

- [#17](https://github.com/chane81/tide-design-system/pull/17) [`5a628b0`](https://github.com/chane81/tide-design-system/commit/5a628b008205f3eeba345d8d005941ce4c4d9b90) [@chane81](https://github.com/chane81) - foundation의 색 스케일 값이 바뀌어 모든 Component의 색이 달라집니다(ADR 0022). 장식·분류 Component인 Badge·Tag·Avatar의 `color`가 장식 계열 `purple`·`mint`를 받습니다. Button·IconButton·Link처럼 Role만 받는 Component에는 들어가지 않습니다.

### 기능 추가와 수정 (patch)

- 의존성 업데이트 [[`5a628b0`](https://github.com/chane81/tide-design-system/commit/5a628b008205f3eeba345d8d005941ce4c4d9b90), [`edb3f2e`](https://github.com/chane81/tide-design-system/commit/edb3f2e94319c7c77f714e650ba7043263e521d2)]:
  - @tide-tds/foundation@0.6.0
  - @tide-tds/icons@0.6.0

## 0.5.1

### 기능 추가와 수정 (patch)

- [`1b64a95`](https://github.com/chane81/tide-design-system/commit/1b64a95d9ef4d502bc8d75cece25b88c9f0e2ca2) [@chane81](https://github.com/chane81) - 닫히는 Toast는 퇴장 전환(150ms) 동안 `inert`가 되어, 안의 액션·닫기 버튼에 Tab·포커스·누름이 닿지 않는다. 닫은 뒤 옆 Toast로 가는 포커스 이동은 그대로다. 보이는 수(`maxVisible`)를 넘어 밀려났다가 다시 보이는 Toast는 `inert`가 풀린다.
- 의존성 업데이트 []:
  - @tide-tds/foundation@0.5.1
  - @tide-tds/icons@0.5.1

## 0.5.0

### 호환되지 않는 변경 (minor)

- [`a3bb49b`](https://github.com/chane81/tide-design-system/commit/a3bb49bff4eaacffbf5292d4803d1dd942b0768c) [@chane81](https://github.com/chane81) - 5단계와 v0 완료(0.5.0): 마지막 Component인 Toast(`ToastRegion`·`ToastQueue`)가 들어가 spec의 Component 33개가 모두 갖춰집니다. 고대비(forced-colors) 모드에서 표면 경계, 포커스 표시, 선택 상태, 상태 아이콘을 수동으로 확인했습니다. 자세한 변경은 같은 릴리스의 다른 항목에 있습니다.

### 기능 추가와 수정 (patch)

- [`b1a32ed`](https://github.com/chane81/tide-design-system/commit/b1a32edca90ac2df7eb66ddae78dc08b06bf65ad) [@chane81](https://github.com/chane81) - `ToastQueue`와 `ToastRegion`을 추가했습니다. 끝난 동작의 결과를 잠깐 알리는 Toast이며 React Aria hooks(`useToastRegion`, `useToast`, react-stately `ToastQueue`)로 만든 client 전용 API입니다. 모듈에서 `new ToastQueue({ maxVisible })`(기본 3개까지 보임, 넘으면 기다림)를 만들어 `<ToastRegion queue>`에 넘기고, 어디서든 `queue.add({ title, description, color, action, timeout, onClose, closeLabel })`로 띄웁니다(`queue.close(key)`·`clear()`로 닫음). 영역은 Toast가 있을 때만 `document.body`에 portal한 `region` 랜드마크(F6로 이동)이고 아래 끝쪽에 최대 폭 24rem, `z-toast`로 쌓이며 열린 Dialog·Popover 위에서도 읽히고 눌립니다. Toast는 제목이 이름인 `alertdialog` 안의 `alert` 글자이고, Alert 배치·상태 아이콘에 raised 표면·`shadow-md`·radius `lg`, 닫기 IconButton과 선택 액션 Button(outline)을 씁니다. `color`는 `Role`(기본 `info`)입니다. 자동 닫힘은 기본 5초이고 더 짧은 값은 5초로 올리며 영역에 hover·focus가 있는 동안 멈춥니다. 액션이 있거나 `danger`(오류)면 자동으로 닫지 않습니다. 닫힌 Toast의 포커스는 옆 Toast로, 마지막이면 영역에 들어오기 전 요소로 돌아갑니다. 등장·퇴장은 Popover와 같은 opacity + blur + 이동이고 움직임 줄이기에서는 opacity만 바뀝니다.
- 의존성 업데이트 []:
  - @tide-tds/foundation@0.5.0
  - @tide-tds/icons@0.5.0

## 0.4.0

### 호환되지 않는 변경 (minor)

- [`0f57f28`](https://github.com/chane81/tide-design-system/commit/0f57f28d0c6718e8cf6c5fe44475a78f09164423) [@chane81](https://github.com/chane81) - 4단계 Component 묶음(0.4.0): 오버레이(Popover·Tooltip·Menu·Select·Combobox·Dialog·AlertDialog)와 Tabs·Accordion·Tag가 들어갑니다. 오버레이는 React Aria hooks 위에 Tide 마크업을 얹은 client Component이고 위치 계산·portal·포커스 관리·퇴장 motion을 공통 모듈로 나눠 씁니다. Popover는 0.3.1에서 먼저 나갔고, 0.3.2는 publish되지 않아 그 내용(Combobox·Dialog·AlertDialog)도 이 릴리스에 들어갑니다. 각 Component의 자세한 변경은 같은 릴리스의 다른 항목에 있습니다.

### 기능 추가와 수정 (patch)

- [`65af92f`](https://github.com/chane81/tide-design-system/commit/65af92fe5b514c207234e717130515cd95978126) [@chane81](https://github.com/chane81) - `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionPanel`을 추가했습니다. 제목을 눌러 내용을 펼치고 접는 client Component이고 React Aria hooks(`useDisclosure`, `useDisclosureGroupState`, `useDisclosureState`, `useButton`)로 만들었습니다. `Accordion`은 루트 `<div>`(radius `lg`, 장식용 경계)이고 `value`/`defaultValue`(펼친 항목 값 목록 `string[]`)/`onValueChange(value)`, `multiple`(기본 `false`: 한 번에 한 항목)을 받습니다. 펼친 항목을 다시 누르면 접힙니다. `AccordionItem`은 `value`(필수)와 `disabled`를 받습니다. `AccordionTrigger`는 제목 요소(`level`, 기본 `<h3>`) 안의 `<button type="button">`이고 `aria-expanded`·`aria-controls`로 패널과 이어지며 Enter·Space로 펼치고 접습니다. 끝의 장식용 chevron은 펼치면 180° 돌고(움직임 줄이기에서는 바로) 높이 애니메이션은 없습니다. `AccordionPanel`은 `role="region"`(또는 `group`)이고 트리거 글자가 이름이며, 접히면 숨고 브라우저 페이지 찾기로 펼쳐집니다(`hidden="until-found"`). 포커스 표시는 `focus-ring`입니다. 상태는 `data-open`(항목·트리거·패널)·`data-disabled`(항목)·`aria-expanded`·`:disabled`(트리거)로 노출합니다.

- [`3a5c1b2`](https://github.com/chane81/tide-design-system/commit/3a5c1b24dfe6c1db46413a4d9ae1a9876d4be940) [@chane81](https://github.com/chane81) - `Tabs`, `TabList`, `Tab`, `TabPanel`을 추가했습니다. 같은 영역의 여러 패널 중 하나를 골라 보여 주는 client Component이고 React Aria hooks(`useTabList`, `useTab`, `useTabListState`)로 만들었습니다. `Tabs`는 루트 `<div>`이고 `value`/`defaultValue`(둘 중 하나는 필수)/`onValueChange(value)`, `orientation`(`horizontal` 기본·`vertical`), `activationMode`(`automatic` 기본·`manual`)를 받습니다. `TabList`는 `role="tablist"`이고 →←(세로면 ↓↑, 끝에서 처음으로 돎)·Home/End로 탭을 옮기며 비활성 탭은 건너뜁니다. RTL locale에서는 ←가 다음 탭입니다. `Tab`은 `<button type="button" role="tab">`이고 `value`(필수)와 `disabled`를 받으며, 같은 `value`의 `TabPanel`(`role="tabpanel"`, `tabIndex` 기본 `0`)과 `aria-controls`·`aria-labelledby`로 이어집니다. 고른 탭은 primary 글자와 2px `border-primary` 막대로 보이고(고대비 모드에서는 시스템 강조색), 막대는 opacity 150ms에 움직임 줄이기가 아니면 가운데에서 펼쳐집니다. 포커스 표시는 `focus-ring`입니다. 고른 탭의 패널만 렌더합니다. 상태는 `data-orientation`(루트)·`data-selected`(탭)·`:disabled`로 노출합니다.

- [`0ccbd31`](https://github.com/chane81/tide-design-system/commit/0ccbd3166ddde52871fc0e4eb5cb85f62ac7f560) [@chane81](https://github.com/chane81) - `TagGroup`과 `Tag`를 추가했습니다. 사용자가 고르거나 입력한 값을 보여 주고 지울 수 있는 라벨 묶음이며, React Aria hooks(`useTagGroup`, `useTag`, `useListState`)로 만든 client Component입니다. `TagGroup`은 `role="grid"`(태그가 없으면 `group`)이고 이름(`aria-label` 또는 `aria-labelledby`)이 타입상 필수입니다. ←→(끝에서 처음으로 돌고 RTL locale은 반대)·Home/End로 태그를 옮기고 비활성 태그는 건너뛰며, Tab 자리는 하나입니다. `onRemove(value)`를 주면 Delete·Backspace와 끝의 지우기 IconButton(24×24, 이름은 「`removeLabel`(기본 「제거」) + 태그 글자」)으로 지우고, 지운 뒤 포커스는 다음(없으면 앞) 태그로 옮겨 갑니다. `Tag`는 `value`·`children`(필수), `disabled`, 색 계열 `color`(`ColorFamilyName`, 기본 `gray`, Role은 받지 않음)를 받고 높이 32px·radius `sm`·subtle 배경입니다. 포커스 표시는 `focus-ring`이고 상태는 `aria-disabled`·`data-color`로 노출합니다.
- 의존성 업데이트 []:
  - @tide-tds/foundation@0.4.0
  - @tide-tds/icons@0.4.0

## 0.3.2

### 기능 추가와 수정 (patch)

- [`1a4ee7c`](https://github.com/chane81/tide-design-system/commit/1a4ee7cd932c535d01f5b999aab9176db199424a) [@chane81](https://github.com/chane81) - `Combobox`, `ComboboxItem`, `ComboboxSection`을 추가했습니다. 글자를 쳐서 옵션을 거르고 하나를 고르는 client Component이고 React Aria hooks(`useComboBox`, `useListBox`, `useOption`, `useListBoxSection`, `useFilter`)로 만들었습니다. `Combobox`는 `role="combobox"` 텍스트 `<input>`이고 Input·Select와 같은 `size`(`sm` 32px, `md` 40px, `lg` 48px)와 `focus-field` 포커스 표시, 입력 끝의 chevron 버튼(누르면 전체 목록, Tab 순서 밖)을 씁니다. 치면 목록이 열리고 친 글자가 들어 있는 옵션만 남습니다(대소문자·악센트 무시). ↓·↑로 열고 옮기며 Enter·누름·Tab으로 고르고, 포커스는 입력에 머뭅니다(가상 포커스). Esc는 닫고 입력을 고른 옵션 글자로 되돌리며, 고르지 않은 글자는 포커스가 떠나면 지워집니다. 거른 결과가 없으면 `emptyMessage`(기본 「결과가 없습니다」)가 보이고 결과 개수는 스크린리더에 알려집니다. 한글 IME 조합 중의 Enter·화살표는 목록 동작에 쓰지 않습니다. `value`(`string | null`)/`defaultValue`/`onValueChange(value)`(입력을 모두 지우면 `null`), `onOpenChange(open)`, `invalid`·`required`·`disabled`를 받고, `Field` 안에서는 label·설명·오류·`aria-invalid`가 자동으로 연결됩니다. `name`을 주면 숨은 input으로 고른 옵션의 `value`가 폼에 제출됩니다. 목록은 Select와 같은 표면·위치·motion으로 `document.body`에 portal되고 바깥을 막지 않습니다. 상태는 `data-open`·`data-invalid`·`data-placement`·`data-highlighted`·`data-selected`·`data-disabled`로 노출합니다.

- [`35d504f`](https://github.com/chane81/tide-design-system/commit/35d504fe1deceaa1deea86ded75b89d79ce8d489) [@chane81](https://github.com/chane81) - `Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`와 `AlertDialog`를 추가했습니다. 화면 가운데에 뜨는 모달 client Component이고 React Aria hooks(`useOverlayTrigger`, `useModalOverlay`, `useDialog`)로 만들었습니다. `DialogContent`는 `document.body`로 portal한 반투명 막(`bg-overlay`, `z-modal`) 안의 `role="dialog"` 요소이고 raised 표면·`shadow-lg`·radius `xl`·여백 24px, `size`(`sm` 24rem, `md` 32rem, `lg` 40rem)를 받습니다. 열면 포커스가 안으로 오고 Tab은 안에서 돌며, Esc·끝 위쪽 닫기 버튼(IconButton, 이름 「닫기」·`closeLabel`)·막 누름·`DialogClose`로 닫히면 포커스가 열기 전 요소로 돌아옵니다. 열린 동안 바깥은 `inert`이고 페이지 스크롤이 잠깁니다. `DialogTitle`·`DialogDescription`은 `aria-labelledby`·`aria-describedby`로 이어집니다. `AlertDialog`는 같은 부분 Component를 쓰는 얇은 변형으로, 내용이 `role="alertdialog"`가 되고 막 누름으로 닫히지 않으며 닫기 버튼이 없고 열리면 첫 버튼(취소)에 포커스가 옵니다. 등장은 opacity + scale 0.96 → 1(`normal`), 퇴장은 opacity + scale 0.98(`fast`)이고 움직임 줄이기에서는 opacity만 바뀝니다. Dialog 안에서 연 Select·Menu 목록과 Tooltip은 Dialog 위에 뜹니다. 상태는 `data-open`으로 노출합니다.

- [`e2d37d4`](https://github.com/chane81/tide-design-system/commit/e2d37d4d0a0736218addd826d10a4030abb6e1d0) [@chane81](https://github.com/chane81) - `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuSection`을 추가했습니다. 트리거에 동작 목록을 띄우는 client Component이고 React Aria hooks(`useMenuTrigger`, `useMenu`, `useMenuItem`, `useMenuSection`)로 만들었습니다. `Menu`는 열림 상태(`open`/`defaultOpen`/`onOpenChange(open)`)만 갖고 DOM이 없습니다. `MenuTrigger`는 기본 `<button type="button">`이고 `render={<Button />}`·`render={<IconButton aria-label="…" />}`로 Tide 모양을 씁니다. `MenuContent`는 `role="menu"`로 `document.body`에 portal되어 `z-popover`로 쌓이고, raised 표면·`shadow-md`·radius `lg`에 여백 3px입니다. `placement`(12가지, 기본 `bottom start`)와 `offset`(기본 4px)을 받습니다. 화살표(끝에서 처음으로 돎)·Home/End·영문 글자로 항목을 옮기고 Enter·Space·누름으로 실행하며, 실행·Esc·바깥 누름·Tab으로 닫히면 포커스가 트리거로 돌아옵니다. `MenuItem`은 radius `sm` 항목이고 `onClick`(키보드 실행 포함), `disabled`, `textValue`를 받습니다. 키보드 위치와 hover는 highlight(primary subtle 배경, primary 글자, 고대비 모드에서는 시스템 색 outline)로 전환 없이 바로 바뀝니다. `MenuSection`은 `heading`(또는 `aria-label`)이 이름인 묶음이고 앞뒤에 구분선이 그려집니다. 바로 나타나고 사라질 때만 opacity가 150ms로 흐려집니다. 상태는 `data-open`·`data-placement`·`data-highlighted`·`data-disabled`로 노출합니다.

- [`ce65929`](https://github.com/chane81/tide-design-system/commit/ce659299c2b116544d61551cf5b3ced15999c524) [@chane81](https://github.com/chane81) - `Select`, `SelectItem`, `SelectSection`을 추가했습니다. 값 하나를 고르는 client Component이고 React Aria hooks(`useSelect`, `useListBox`, `useOption`, `useListBoxSection`, `HiddenSelect`)로 만들었습니다. `Select`는 입력창 모양의 트리거 `<button>`이고 Input과 같은 `size`(`sm` 32px, `md` 40px, `lg` 48px)와 `focus-field` 포커스 표시, 장식용 chevron을 씁니다. `value`(`string | null`)/`defaultValue`/`onValueChange(value)`, `open`/`defaultOpen`/`onOpenChange(open)`, `placeholder`(기본 「선택하세요」), `invalid`·`required`·`disabled`를 받고, `Field` 안에서는 label·설명·오류·`aria-invalid`가 자동으로 연결됩니다. `name`을 주면 숨은 `<select>`로 고른 값이 폼에 제출되고, `required`면 비어 있을 때 제출이 막히고 트리거로 포커스가 옵니다. 목록은 `role="listbox"`로 `document.body`에 portal되어 `z-popover`로 쌓이고(Dialog 위), Menu와 같은 raised 표면·여백 3px에 트리거보다 좁지 않습니다. 키보드는 Enter·Space·↓(고른 옵션)·↑(마지막 옵션)로 열고 화살표·Home/End·영문 글자로 옮기며 Enter·Space·누름으로 고릅니다. 닫힌 트리거에서 글자를 치면 바로 고릅니다. Esc·바깥 누름·Tab으로 닫히면 포커스가 트리거로 돌아옵니다. `SelectItem`은 `value`(필수)·`disabled`·`textValue`를 받고, 고른 옵션은 회색 배경과 체크 아이콘으로 보입니다. 상태는 `data-open`·`data-invalid`·`data-placement`·`data-highlighted`·`data-selected`·`data-disabled`로 노출합니다.

- [`2d1789d`](https://github.com/chane81/tide-design-system/commit/2d1789dac42e3e3ded07eeb915ac8300c3cf132a) [@chane81](https://github.com/chane81) - `Tooltip`, `TooltipTrigger`, `TooltipContent`를 추가했습니다. 트리거에 짧은 설명 한 줄을 붙이는 client Component이고 React Aria hooks(`useTooltipTrigger`, `useTooltip`, `useOverlayPosition`)로 만들었습니다. `Tooltip`은 열림 상태(`open`/`defaultOpen`/`onOpenChange(open)`)와 `delay`(기본 500ms), `closeDelay`(기본 300ms), `disabled`를 갖고 DOM이 없습니다. `TooltipTrigger`는 기본 `<button type="button">`이고 `render={<IconButton aria-label="…" />}`로 Tide 모양을 씁니다. 마우스를 올리면 `delay` 뒤에, 키보드 포커스면 바로 열리고, Esc·포커스 이탈·포인터 이탈·트리거 누름으로 닫힙니다. 열린 동안 트리거의 `aria-describedby`가 설명을 가리킵니다. `TooltipContent`는 `role="tooltip"`으로 `document.body`에 portal되어 `z-tooltip`으로 Dialog·Popover 위에 쌓이고, Popover와 같은 raised 표면·`shadow-md`에 여백 4px·8px, `text-body-sm`입니다. `placement`(12가지, 기본 `top`)와 `offset`(기본 4px)을 받습니다. 바로 나타나고 사라질 때만 opacity가 150ms로 흐려집니다. 상태는 `data-open`·`data-placement`로 노출합니다.
- 의존성 업데이트 []:
  - @tide-tds/foundation@0.3.2
  - @tide-tds/icons@0.3.2

## 0.3.1

### 기능 추가와 수정 (patch)

- [`db771a4`](https://github.com/chane81/tide-design-system/commit/db771a43d04f5abcf2ce0eaba1d07d0aecfeba79) [@chane81](https://github.com/chane81) - `Popover`, `PopoverTrigger`, `PopoverContent`를 추가했습니다. 트리거 옆에 짧은 내용을 띄우는 client Component이고 React Aria hooks(`useOverlayTrigger`, `usePopover`, `useDialog`)로 만들었습니다. `Popover`는 열림 상태(`open`/`defaultOpen`/`onOpenChange(open)`)만 갖고 DOM이 없습니다. `PopoverTrigger`는 기본 `<button type="button">`이고 `render={<Button />}`로 Tide Button 모양을 씁니다. `PopoverContent`는 `role="dialog"`로 `document.body`에 portal되어 `z-popover`로 쌓이고, raised 표면·`shadow-md`·radius `lg`·투명 경계(고대비 모드에서 보임)입니다. `placement`(12가지, 기본 `bottom`)와 `offset`(기본 8px)을 받고, 공간이 모자라면 뒤집거나 높이를 줄여 트리거를 덮지 않습니다. 열면 포커스가 내용으로 가고 Esc·바깥 누름·트리거 다시 누름으로 닫히며 포커스가 트리거로 돌아옵니다. 등장은 opacity + blur 4px + 4px 이동(300ms), 퇴장은 그 절반(150ms)이고 움직임 줄이기에서는 opacity만 바뀝니다. 상태는 `data-open`·`data-placement`로 노출합니다.
- 의존성 업데이트 []:
  - @tide-tds/foundation@0.3.1
  - @tide-tds/icons@0.3.1

## 0.3.0

### 호환되지 않는 변경 (minor)

- [`f6b1915`](https://github.com/chane81/tide-design-system/commit/f6b1915087cf93a854b63e8598370ff42d797af0) [@chane81](https://github.com/chane81) - 3단계 Component 묶음(0.3.0): Badge·Card·Separator, Alert, Avatar, Skeleton·Progress, Table, Breadcrumb·Pagination이 들어갑니다. 모두 `"use client"` 없이 서버 컴포넌트에서 렌더됩니다. 각 Component의 자세한 변경은 같은 릴리스의 다른 항목에 있습니다.

### 기능 추가와 수정 (patch)

- [`1dd619e`](https://github.com/chane81/tide-design-system/commit/1dd619e4812766f3784cd033c9d00ca6f67109d0) [@chane81](https://github.com/chane81) - `Alert`를 추가했습니다. 화면 안에서 상태나 알릴 내용을 보여 주는 표면(radius `lg`, 역할 경계와 subtle 배경)이고 `"use client"`가 없어 서버 컴포넌트에서 바로 씁니다. `color`는 Role만 받습니다(앱이 더한 Role 포함, 기본 `info`). `info`·`success`·`warning`·`danger`는 모양이 다른 상태 아이콘(장식용)을 쓰고, `neutral`·`primary`·앱 Role은 `info`와 같은 아이콘입니다. `title`(제목), `children`(본문), `role`(`"alert"`·`"status"`, 기본은 역할 없는 정적 표시), `onClose`(주면 닫기 IconButton이 생기는 제어형 콜백), `closeLabel`(기본 `"닫기"`)을 받습니다. foundation 대비 쌍에 역할 경계 × 같은 역할 subtle(3:1)과 포커스 표시 × 역할 subtle(3:1)을 더했습니다. 기존 Token 값은 바뀌지 않습니다.

- [`14230a6`](https://github.com/chane81/tide-design-system/commit/14230a62d00fe08e0c867856b4c5adb525915189) [@chane81](https://github.com/chane81) - `Avatar`를 추가했습니다. 사용자 이미지를 원(radius `full`) 안에 보여 주고, 이미지가 없거나 불러오지 못하면 사람 모양 fallback 아이콘이 보입니다. `"use client"`가 없어 서버 컴포넌트에서 바로 쓰고, 로드 실패 fallback도 JavaScript 없이 처리합니다(아이콘 위 층에 이미지를 CSS 배경으로 깔아, 실패하면 아무것도 그리지 않습니다). `alt`(필수, 주면 `role="img"`의 이름, `""`이면 장식용), `src`, `size`(`xs` 24px/`sm` 32px/`md` 40px/`lg` 48px, 기본 `md`), `color`(fallback 색, 색 계열 이름 `ColorFamilyName`만, 앱 장식 계열 포함, 기본 `gray`)를 받습니다. 눌러야 하면 Button이나 IconButton 안에 넣습니다.

- [`d57d6b0`](https://github.com/chane81/tide-design-system/commit/d57d6b0e3e1d3399f13be4db92a4362627a6d0c7) [@chane81](https://github.com/chane81) - `Breadcrumb`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbCurrent`와 `Pagination`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`를 추가했습니다. 둘 다 이름 있는 `<nav>` 탐색 영역(기본 「이동 경로」·「페이지 이동」)이고 `"use client"` 없이 서버 컴포넌트에서 바로 씁니다. Breadcrumb은 항목 앞에 읽히지 않는 구분자 아이콘을 붙이고, 현재 페이지(`BreadcrumbCurrent`)에 `aria-current="page"`를 붙입니다. Pagination 번호는 Button 모양의 링크(32px, `current`면 `aria-current="page"`)이고 이전/다음은 이름 있는 IconButton(화살표, `disabled` 지원)입니다. `BreadcrumbLink`·`PaginationLink`·이전/다음은 `render`로 Next `Link`를 받습니다. 색(`color`)·`variant`·`size` 축은 없습니다.

- [`f721899`](https://github.com/chane81/tide-design-system/commit/f721899f457d2166aeb7016f1e58473c2a222f84) [@chane81](https://github.com/chane81) - `Skeleton`과 `Progress`를 추가했습니다. 둘 다 `"use client"`가 없어 서버 컴포넌트에서 바로 씁니다. `Skeleton`은 내용이 오기 전 자리를 회색 모양으로 표시하고(`aria-hidden`이라 읽히지 않음), 깜빡임은 움직임 줄이기에서 멈춥니다. `variant`(`text` 기본, 높이 1em/`rect`, 높이는 `className`/`circle`), `size`(`circle`에만, Avatar와 같은 `xs` 24px~`lg` 48px, 기본 `md`)를 받습니다. `Progress`는 값을 아는 진행을 막대로 보여 주는 `role="progressbar"`이고 `aria-valuenow`·`aria-valuemin`·`aria-valuemax`를 노출합니다. `value`(필수, 0~`max`로 자름), `max`(기본 100), `size`(`sm` 4px/`md` 8px, 기본 `md`), `color`(Role만, 앱 Role 포함, 기본 `primary`)를 받고, `aria-label`이나 `aria-labelledby` 중 하나가 타입상 필수입니다. 값을 모르는 진행(indeterminate)은 두지 않으니 Spinner를 씁니다. 움직임 줄이기에서도 진행 표시는 그대로이고 너비 전환만 빠집니다.

- [`47ae615`](https://github.com/chane81/tide-design-system/commit/47ae615ed5b3023d2502867457ef3d2a95660312) [@chane81](https://github.com/chane81) - `Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell`을 추가했습니다. 시맨틱 `<table>`·`<thead>`·`<tbody>`·`<tr>`·`<th>`·`<td>`를 그대로 렌더하고 `"use client"`가 없어 서버 컴포넌트에서 바로 씁니다. 부분마다 자기 요소의 props와 `ref`, `className`(기본 class를 이김)을 받습니다. `TableHeaderCell`은 기본 `scope="col"`이고 행 머리에는 `scope="row"`를 줍니다. `TableBody` 바로 아래 행은 마우스를 올리면 transition 없이 배경이 바뀝니다(머리·바닥 행은 그대로). 숫자 열은 칸에 `className="tabular-nums text-end"`를 줍니다. 정렬·행 선택·가상화와 색(Role)·`variant`·`size` 축은 없습니다.
- 의존성 업데이트 [[`1dd619e`](https://github.com/chane81/tide-design-system/commit/1dd619e4812766f3784cd033c9d00ca6f67109d0)]:
  - @tide-tds/foundation@0.3.0
  - @tide-tds/icons@0.3.0

## 0.2.1

### 기능 추가와 수정 (patch)

- [`e563d96`](https://github.com/chane81/tide-design-system/commit/e563d964dff69893b34ab4a4dd377e6a7d37abe8) [@chane81](https://github.com/chane81) - `Badge`, `Card`, `Separator`를 추가했습니다. 셋 다 `"use client"`가 없어 서버 컴포넌트에서 바로 씁니다. `Badge`는 상호작용 없는 상태·분류 라벨(`span`)로, 뜻은 `children` 텍스트로 전하고 `color`는 색 이름(`Color`: 상태는 Role, 분류는 색 계열 이름, 앱이 더한 Role·장식 계열 포함, 기본 `neutral`), `variant`(`subtle`/`solid`), `size`(`sm` 20px/`md` 24px)를 받습니다. `Card`는 그림자 없이 경계만 있는 surface 표면(radius `lg`, 여백 16px)이고 `render`로 `article`·`section`·`li` 등으로 바꿉니다. `Separator`는 네이티브 `<hr>`로, 기본은 separator 역할이고 `orientation="vertical"`이면 `aria-orientation`, `decorative`면 `role="none"`이 붙습니다. 고대비 모드에서는 Badge·Card 경계와 Separator 선이 시스템 글자색으로 그려집니다.
- 의존성 업데이트 []:
  - @tide-tds/foundation@0.2.1
  - @tide-tds/icons@0.2.1

## 0.2.0

### 호환되지 않는 변경 (minor)

- [`0bed231`](https://github.com/chane81/tide-design-system/commit/0bed23130717e2d45da4f6ec76e0e1cdb37ad987) [@chane81](https://github.com/chane81) - 색 이름(Color)과 앱 브랜드 색 계열을 더했습니다. 기존 Role class(`bg-primary-solid` 등)와 `--tide-*` 변수는 이름과 값이 그대로입니다.

  - `@tide-tds/foundation`: `data-color`로 Role 6개와 색 계열 6개(`blue`, `gray`, `green`, `amber`, `red`, `cyan`) 중 하나를 고르고, accent class(`bg-accent-solid`, `bg-accent-subtle`, `text-accent`, `text-accent-on-solid`, `border-accent` 등)로 칠합니다. 색 계열마다 Theme별 변수 묶음(`--tide-blue-solid` 등)과 accent 변수(`--tide-accent-*`)가 생겼습니다.
  - `@tide-tds/foundation/color-family`: `defineColorFamily`로 앱 브랜드 계열을 정의하고 `tide-color build brand.ts > brand.css`로 CSS를 만듭니다. light·dark 대비를 검사해 기준에 못 미치면 exit 1로 실패합니다.

- [`3c1e391`](https://github.com/chane81/tide-design-system/commit/3c1e3912a7bc2f6682b1ad8fbf75d67894426df6) [@chane81](https://github.com/chane81) - Role과 색 계열 이름을 따로 등록합니다. Button·IconButton·Link의 `color`는 Role만 받습니다.

  - `@tide-tds/foundation`: `RoleRegistry`와 `ColorFamilyRegistry` interface, `ColorFamilyName`, `TideRole` 타입을 냅니다. `Role`은 `keyof RoleRegistry`이고, `Color`는 `Role | ColorFamilyName`입니다. 앱이 이름을 더하지 않으면 `Role`은 지금과 같은 6개입니다.
  - `@tide-tds/components`: 위 타입을 다시 냅니다. 앱은 `declare module "@tide-tds/components" { interface RoleRegistry { brand: true } }`로 Role을 더하고 `<Button color="brand">`로 씁니다. 색은 `tide-color build`로 만든 CSS를 씁니다. `blue`, `gray` 같은 색 계열 이름은 Badge·Tag 같은 장식 Component용입니다.

### 기능 추가와 수정 (patch)

- [`ae9a67f`](https://github.com/chane81/tide-design-system/commit/ae9a67fb424c12b51520e89dd70b164ffe08890d) [@chane81](https://github.com/chane81) - `Button`을 추가했습니다. `variant`(채움 방식 `solid`/`subtle`/`outline`/`ghost`) × `color`(Role: Tide Role 6개와 앱이 더한 Role) × `size`(`xs`~`lg`)로 모양을 고르고, `startIcon`·`endIcon`, `loading`, `disabled`, `render`(예: `render={<Link href="/x" />}`)를 받습니다. 루트에 `data-color`가 붙고(기본 `primary`) 바깥 색을 물려받지 않습니다. 누르면 살짝 줄어들고 `noPressScale`로 끕니다. 공통 union 타입 `FillVariant`와 `Role`도 루트에서 export합니다.

- [`5df88cd`](https://github.com/chane81/tide-design-system/commit/5df88cde3952ad539db5656b4f49d032c90a054d) [@chane81](https://github.com/chane81) - `Checkbox`, `Radio`, `CheckboxGroup`, `RadioGroup`을 추가했습니다. 네이티브 체크박스·라디오라 Space 토글, 화살표 이동, form 제출이 그대로 됩니다. `size`(`sm`/`md`, 누르는 영역은 24×24px), `color`(Role, 루트 `data-color`, 기본 `primary`), `invalid`, `disabled`를 받고, Checkbox는 `indeterminate`를 받습니다. RadioGroup은 `name`과 `value`/`defaultValue`/`onValueChange`로 선택을 정합니다. `ref`와 HTML 속성은 input에, `className`·`style`은 루트 label에 붙습니다. `Field`에 `group`을 더했습니다. 묶음을 감싸면 label이 묶음 이름, 설명·오류가 묶음 설명이 되고, 오류 상태는 각 항목의 `aria-invalid="true"`로 붙습니다.

- [`31cb71a`](https://github.com/chane81/tide-design-system/commit/31cb71a6c35714a9666f35ad0f88ce6c1bdbabef) [@chane81](https://github.com/chane81) - `Field`, `Input`, `Textarea`를 추가했습니다. `Field`에 `label`, `description`, `error`를 주면 안의 입력창에 `id`, `aria-describedby`, `aria-invalid`, `required`, `disabled`가 자동으로 연결됩니다. 오류 상태는 `aria-invalid="true"`와 `data-invalid`로 나타나고, 포커스 중에는 포커스 표시(`focus-field`)가 오류 색을 이깁니다. `Input`·`Textarea`는 네이티브 요소이고 `size`(`sm`/`md`/`lg`, 같은 size의 Button과 높이가 같음), `invalid`를 받습니다. `Field`는 서버 컴포넌트로 쓸 수 있습니다.

- [`ed2d2c9`](https://github.com/chane81/tide-design-system/commit/ed2d2c95ebfdd7a0ae2f3a6d74d401bf571db0ab) [@chane81](https://github.com/chane81) - `IconButton`과 `Link`를 추가했습니다.

  - `IconButton`: 아이콘만 있는 버튼입니다. `aria-label`과 아이콘(`children`)이 필수입니다. Button과 같은 `variant`·`color`·`size`(`xs`~`lg`, 24/32/40/48px 정사각형, 아이콘 16/16/20/24px), `loading`, `disabled`, `noPressScale`, `render`를 받습니다.
  - `Link`: 문장 안 텍스트 링크입니다. `color`(Role, 기본 `primary`)로 글자색을 고르고, 밑줄이 항상 있습니다. `render={<NextLink href="/x" />}`로 Next.js `Link`를 씁니다. 서버 컴포넌트에서 쓸 수 있습니다.

- [`df80986`](https://github.com/chane81/tide-design-system/commit/df80986f32e99f0a8971e9bd27faf7af6757e016) [@chane81](https://github.com/chane81) - `Switch`를 추가했습니다. 네이티브 `<input type="checkbox" role="switch">`라 스크린리더가 「스위치」로 읽고, Space로 켜고 끄며, form 제출이 그대로 됩니다. `children`이 label이 되고, Field 안에 두면 Field의 label·설명·오류가 연결됩니다. `size`(`sm`/`md`/`lg`, track 28×16·36×20·44×24px), `color`(Role, 기본 `primary`, 루트에 `data-color`), `invalid`를 받습니다. `ref`와 HTML 속성은 input에, `className`·`style`은 바깥 `label`에 붙습니다. 고대비 모드에서는 켜진 track이 강조 시스템 색으로 채워지고, 움직임 줄이기에서는 thumb이 바로 자리를 바꿉니다.
- 의존성 업데이트 [[`0bed231`](https://github.com/chane81/tide-design-system/commit/0bed23130717e2d45da4f6ec76e0e1cdb37ad987), [`3c1e391`](https://github.com/chane81/tide-design-system/commit/3c1e3912a7bc2f6682b1ad8fbf75d67894426df6)]:
  - @tide-tds/foundation@0.2.0
  - @tide-tds/icons@0.2.0

## 0.1.0

### 호환되지 않는 변경 (minor)

- [`81183fd`](https://github.com/chane81/tide-design-system/commit/81183fdd015ecf3c197ebe410fb9a4d9dc8a801b) [@chane81](https://github.com/chane81) - Tide 첫 공개 릴리스입니다. `@tide-tds/components` 하나를 설치하면 Foundation과 아이콘이 함께 설치됩니다. 설치 방법은 문서 사이트의 「시작하기」를 따릅니다.

  - `@tide-tds/foundation`: 컬러(Role 6개, light/dark Theme, 대비 검사), 타이포그래피, radius·그림자·포커스 표시, 움직임·쌓임 단계 Token과 Tailwind CSS 연동, tailwind-merge 설정을 제공합니다.
  - `@tide-tds/icons`: Lucide 기반 아이콘 2,029개를 Tide 이름(`PlusIcon` 등)으로 제공합니다. 쓰지 않는 아이콘은 번들에 들어가지 않습니다.
  - `@tide-tds/components`: `VisuallyHidden`, `Typography`, `Spinner`를 제공합니다. 모두 서버 컴포넌트로 쓸 수 있습니다.

### 기능 추가와 수정 (patch)

- [`f95340c`](https://github.com/chane81/tide-design-system/commit/f95340c6103fba5cdd0f107ebace97603a7c7825) [@chane81](https://github.com/chane81) - 로딩 표시 Component `Spinner`를 더했다. 서버 컴포넌트로 쓸 수 있다.

  - 역할은 `status`이고 접근 가능한 이름 「로딩 중」이 기본으로 붙는다. `aria-label`(또는 `aria-labelledby`)로 바꾼다.
  - `size`는 `xs`·`sm` 14px, `md` 16px(기본값), `lg` 20px다. 같은 size Component의 텍스트 옆 아이콘 크기와 같다.
  - 회전은 `animate-spin`이고 움직임 줄이기에서도 멈추지 않는다. 색은 `currentColor`라 주변 글자색을 따른다.
  - 공통 size union 타입 `Size`(`xs`/`sm`/`md`/`lg`)를 루트에서 export한다.

- 의존성 업데이트 [[`81183fd`](https://github.com/chane81/tide-design-system/commit/81183fdd015ecf3c197ebe410fb9a4d9dc8a801b), [`3c5ad7f`](https://github.com/chane81/tide-design-system/commit/3c5ad7f5a14ae2b4a432ce5bd34c783eb799e168), [`c3badd4`](https://github.com/chane81/tide-design-system/commit/c3badd47219db4e6a6263be2e6fa2c03669fdaa7)]:
  - @tide-tds/foundation@0.1.0
  - @tide-tds/icons@0.1.0
