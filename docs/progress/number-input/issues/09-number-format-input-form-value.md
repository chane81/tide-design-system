# 09. NumberFormatInput 폼 제출 값

Status: resolved
Type: task
Blocked by: 04, 05

## 문제

`name`을 주고 네이티브 폼으로 제출하면 화면 글자(`"1,234원"`, `"010-1234-5678"`)가 전송된다. 받는 쪽에서 구분자와 단위를 다시 지워야 한다.

## 범위

- 숨은 input으로 포맷을 뺀 값을 제출한다. 전송 형태(숫자 모드·패턴 모드의 `digits` 사용 여부, `-`·`1.` 같은 치는 중인 글자)와 화면 글자를 함께 보낼지는 구현하면서 정하고 근거를 남긴다.
- 같은 `name`으로 값이 두 번 전송되지 않게 한다.
- `form` 속성, `disabled`(Field에서 받은 값 포함), 빈 칸, 비제어 입력, 폼 reset, `required` 검증을 확인한다.
- 이미 화면 글자를 받는 앱이 있을 수 있으므로 제출 값이 바뀐다는 점을 changeset에 적는다.

## 완료 조건

- `FormData`로 위 경우를 확인하는 테스트가 있다.
- docs에 제출되는 값을 적고 changeset을 추가한다.

## Comments

- 2026-11-30 사용자 결정: 폼 제출 때 숫자 값도 보낸다. NumberFormatInput 첫 PR에는 넣지 않고 이 티켓에서 다룬다. 함께 정한 것: `mask` 이름 유지, 서울 `02`용 함수형 `mask`는 이번에 제외, 기본값은 음수 막기·소수 자릿수 제한 없음.
- 2026-12-21 구현 결과:
  - `name`이 있으면 숨은 `<input type="hidden">` 하나에 포맷을 뺀 값을 넣고, 화면 칸에서는 `name`을 뺀다. 같은 이름이 두 번 가지 않는다. 화면 칸은 `required` 검사만 맡는다(hidden은 제약 검사 대상이 아니다).
  - 숫자 모드는 `digits`를 보낸다. `value`(Number)를 문자열로 바꾸면 큰 자릿수가 지수 표기(`1e+21`)가 되거나 정밀도를 잃고, `fixedDecimalPlaces`로 채운 자리(`7.00`)도 사라지기 때문이다. 치는 중인 글자는 정리한다: 숫자가 없으면(`-`, `.`) 빈 글자, 끝의 `.`은 뺀다(`1.` → `1`), 앞의 `.`은 `0.`으로 채운다. 소수점은 locale과 상관없이 `.`.
  - 패턴 모드는 `digits`를 그대로 보낸다(앞자리 0 유지). 틀을 다 채웠는지는 검사하지 않는다.
  - 화면 글자는 함께 보내지 않는다. 필요한 앱은 `onValueChange`의 `formattedValue`를 쓴다. 새 prop은 없고 기존 `name`에 JSDoc만 더했다.
  - `disabled`는 `useFieldControl`로 Field 값까지 받아 hidden에도 준다. `form` 속성도 hidden에 넘긴다.
  - 폼 reset: 이전에는 React 제어 칸이라 reset해도 값이 그대로였다. 폼의 `reset` 이벤트에서 처음 값(마운트 때 `value ?? defaultValue`)으로 되돌리고 `onValueChange`로 알린다. DatePicker·Select(React Aria)와 같은 동작이다.
  - 테스트: `NumberFormatInput.form.test.tsx`(FormData로 숫자·패턴 모드, 치는 중인 글자, locale 소수점, 큰 자릿수, 제어 입력, 빈 칸, `form` 속성, disabled·Field disabled, 비제어 + reset, required).
  - changeset은 `@tide-design/components` minor. 1.0 전이라 호환되지 않는 변경을 minor로 올리는 기존 관례(CHANGELOG 「호환되지 않는 변경 (minor)」)를 따랐다.
  - 판단 보류: `-`만 친 칸은 화면 글자가 있어 `required`를 통과하지만 빈 글자를 보낸다. 기본 동작으로 막을지(예: 숫자가 없으면 `setCustomValidity`)는 사용자가 정한다.
- 2026-12-22 사용자 결정(A): 제출 값이 비는 칸(`-`만 친 칸 등)은 `required`일 때 검사에서 막는다. 구현 결과:
  - 화면 칸에 `setCustomValidity`를 건다(`hooks/useEmptyValueValidity.ts`). 조건은 `required`(Field 값 포함) + 화면 글자 있음 + 제출 값 빈 글자. `name`과 상관없이 적용한다. 숫자를 치면 바로 풀리고, `required`가 아니면 건드리지 않는다.
  - 문구: 직접 쓰지 않고 `required` 빈 `<input>`의 `validationMessage`를 읽어 쓴다. 브라우저가 빈 칸에 보이는 문구와 같고 언어도 브라우저를 따르므로, Tide가 locale별 문구를 따로 두지 않아도 다른 빈 칸과 같은 경험이 된다. `validity`는 `valueMissing`이 아니라 `customError`로 잡힌다.
  - Field 오류 표시: 바꾸지 않는다. 이 Component는 빈 `required` 칸에도 Field 오류 상태를 스스로 켜지 않으므로(브라우저 말풍선만) 같은 동작에 맞췄다. 오류 문구를 Field에 보이려면 앱이 `invalid`·`error`를 준다.
  - 앱이 ref로 건 `setCustomValidity`는 지우지 않는다. 이 hook이 건 문구만 지운다.
  - 테스트: `NumberFormatInput.form.test.tsx` 「제출 값이 빈 required 칸」(checkValidity·validationMessage·제출 차단, 다시 숫자를 치면 풀림, required 아님, 앱의 custom validity 유지).
