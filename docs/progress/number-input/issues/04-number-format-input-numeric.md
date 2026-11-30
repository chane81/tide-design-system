# 04. NumberFormatInput 숫자 모드

Status: resolved
Type: task
Blocked by: 03

## 문제

칠 때 바로 구분자를 넣는 숫자 입력이 없다. `NumberFormatInput`을 만들고 숫자 모드(천 단위·만 단위 구분, locale 구분자, prefix/suffix, 소수 자릿수, 음수)를 넣는다.

## 범위

- 공개 props: `value`·`defaultValue`(`number | null`), `onValueChange(value, formattedValue, digits)`, `size`, `invalid`, `prefix`, `suffix`, `decimalPlaces`, `fixedDecimalPlaces`, `allowNegative`, `groupStyle`(`thousand`·`wan`·`none`), `groupSeparator`, `decimalSeparator`, `locale`. 나머지는 `<input>` 속성.
- `type="text"` + `inputMode`(소수면 `decimal`, 정수면 `numeric`). Field 연결·ref는 `Input`과 같다.
- IME 조합 글자를 막는다(`NumberFormatInput/hooks/useNumberCompositionGuard`).
- 증감 버튼·화살표 키 증감은 넣지 않는다.
- 테스트, `src/index.ts`·GLOSSARY.

## Comments

- 2026-11-30 (에이전트)
  - `NumberFormatInput/NumberFormatInput.tsx`가 공통 처리(제어 값 변환, `onValueChange`, IME, `inputMode`)를 하고, 숫자 모드는 `components/NumericModeInput.tsx`(`useNumericFormat` + `NumberFormatBase`, `customInput={Input}`)가 그린다. Tide 옵션 → 라이브러리 옵션은 `libs/numericFormat.ts`.
  - `digits`(숫자 모드): 부호 `-`와 소수점 `.`을 포함한 숫자 문자열(라이브러리 `values.value`). 구분자·prefix·suffix는 빠지고 소수점은 locale과 상관없이 `.`다.
  - 제어 값: 마지막으로 알린 값이 그대로 돌아오면 그때의 `digits`로 그린다. `-`·`1.` 중간 상태가 제어 입력에서 남는 것을 테스트로 고정했다. 라이브러리는 `value={null}`을 비제어로 읽어 칸을 비우지 않아 빈 문자열로 넘긴다(바깥에서 비우기 테스트).
  - `inputMode`: 소수를 받으면 `decimal`, `decimalPlaces={0}`이면 `numeric`. `allowNegative`면 라이브러리 기본(iPhone 밖에서만 `numeric`, iPhone 숫자 키패드에 `-`가 없다)에 맡긴다.
  - locale: `Intl.NumberFormat(locale).formatToParts`로 구분자 기본값을 정한다. 묶음 구분자와 같은 글자는 소수점으로 받지 않는다(de-DE의 `.`).
  - 확인(Chromium·forced-colors, vitest browser): 즉시 구분자, Backspace가 구분자를 건너뜀, prefix/suffix, 소수 자릿수·blur 채움, 음수, 만 단위, locale, `none`, defaultValue 첫 렌더에 콜백 없음, 바깥 value 변경 때 콜백 없음, IME 조합 글자 차단.
  - 확인 못 함: 실제 OS IME, Firefox·WebKit, 모바일 키패드(`inputMode`는 속성 값만 확인).
