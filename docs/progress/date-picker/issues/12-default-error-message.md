# 12. DatePicker 기본 오류 문구

Status: resolved
Type: task
Blocked by: 11

## 문제

DatePicker 칸에 막힌 날(`isDateUnavailable`)이나 `min`·`max` 밖 날을 치면 오류 상태(`data-invalid`)만 되고 이유 문구가 없다. 앱이 Field `error`를 줘야만 문구가 나온다([티켓 11](11-date-unavailable-preset.md) (C)안). 사용자 결정(2026-12-04)으로 (A)안을 택한다. Field가 안쪽 입력이 올린 기본 오류 문구를 받아 보이고, 앱이 `error`를 주면 앱 문구가 이긴다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)).

## 범위

- 문구 언어는 DatePicker `locale`, 경계 날짜는 `format`을 따른다.
- Field 공용 변경은 최소로. 앱 `error`를 준 경우와 문구를 올리지 않는 입력(Input·Textarea·Select·Combobox·NumberFormatInput·CheckboxGroup·RadioGroup)의 서버 HTML과 동작은 그대로. Field를 통째로 client로 바꿔야 하면 멈추고 선택지를 남긴다.
- 기본 문구는 client에서만 생긴다. 보이면 오류 `<p>`, 입력의 `aria-describedby`, Field 루트 `data-invalid`가 붙는다.
- 검증 시점은 지금과 같다(포커스가 떠날 때). Field 밖 DatePicker는 범위 밖(오류 상태만).
- 테스트, 스토리 play, MDX(DatePicker·Field), ADR 0045, changeset.

## 완료 조건

- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과

## Comments

### 2026-12-04 구현

- 문구 출처: react-stately 3.51.0 `dist/private/datepicker/utils.mjs` 27~40·48줄의 `getValidationResult`는 locale을 `navigator.language`로 정하고 인자로 받지 않는다. 사전(`dist/private/intl/datepicker/*.mjs`)은 package `exports`(`./*` → `dist/exports/*`)에 없어 import할 수 없다. react-aria 3.53.1 `exports`의 `./i18n/*`(`i18n/ko-KR.mjs` 등)는 공개라 `"@react-stately/datepicker"` 문구를 꺼낼 수 있지만, 한 locale 모듈이 react-aria 전체 문구(ko-KR 약 7.8KB)를 담고 locale마다 정적 import가 필요하다. 그래서 Tide가 같은 문구의 ko·en을 `DatePicker/constants/defaultError.ts`에 두고, `locale`의 언어가 `ko`가 아니면 en을 쓴다.
- 판정: `useDatePickerState`의 `displayValidation`(포커스가 떠날 때·제출 때 갱신)의 `rangeUnderflow`·`rangeOverflow`·`badInput`(react-stately가 막힌 날에 쓴다)으로 문구를 고른다(`libs/defaultError.ts`). 둘이 겹치면 이어 붙인다. 경계 날짜는 `formatDate(date, parts)`로 `format`대로 적는다.
- Field: 루트 `<div>`를 client `FieldRoot`가 그리고 기본 문구 상태를 갖는다(`Field/hooks/useFieldErrorContext.ts`). Field는 서버 Component로 남아 id·설명·앱 오류를 그대로 서버에서 그린다. 앱 오류가 없을 때 오류 자리에는 `null` 대신 `FieldDefaultError`(client, 서버에서는 빈 출력)를 둔다. 자식 수가 같아야 안쪽 `useId` 값이 바뀌지 않는다. 오류 `<p>` 마크업은 `FieldErrorMessage`로 나눠 앱 오류와 기본 문구가 함께 쓴다. `FieldLabelledControl`은 기본 문구가 있으면 `describedBy` 끝에 오류 id를 붙이고, FieldContext에 `reportError`를 더한다. DatePicker는 `hooks/useFieldErrorReport.ts`로 문구를 올리고 바뀌거나 사라지면 지운다.
- 서버 HTML: 바꾸기 전 코드에서 8개 입력 × 4가지 조합(기본, 설명+required, 설명+error, error+`invalid={false}`)의 `renderToString` 결과를 스냅샷(`Field/__snapshots__/Field.test.tsx.snap`)으로 먼저 커밋했고, 바꾼 뒤 그대로 통과한다. 스냅샷에 `useId` 값이 들어 있어 트리 모양이 바뀌어도 잡힌다.
- `required` 빈 값 제출은 문구를 만들지 않는다. 그때 react-stately가 주는 문구는 브라우저 검증 메시지라 `locale`을 따르지 않고, Input·Select 등 다른 입력도 빈 값 문구를 Field `error`로 받으므로 맞춘다.
- `invalid={false}`로 앱 `error`를 숨긴 Field에서도 DatePicker가 스스로 오류면 기본 문구가 보인다(빨간 테두리와 맞춘다).
- 테스트: `libs/defaultError` 단위(ko·en·ja→en·`ko-KR-u-fw-mon`, format, 겹침, 빈 값), DatePicker(막힌 날 ko, `en-US`, min·max 문구와 format, 고치면 사라짐, `aria-describedby`·루트 `data-invalid`, 앱 error 우선, Field 밖, required 빈 값), Field 서버 HTML 스냅샷.
- 문서: 스토리 「Field와 오류」에 `error` 없는 두 번째 Field와 막힌 날을 치는 play. 「선택 제한」 play는 열린 달력 a11y 검사를 위해 그대로 둔다. MDX 「고를 수 있는 날 막기」에 문구 표·언어·Field 밖 동작, 「앱이 할 일」 수정. Field MDX 「오류 보이기」에 한 줄.
