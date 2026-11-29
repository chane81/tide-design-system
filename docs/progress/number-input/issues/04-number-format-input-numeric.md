# 04. NumberFormatInput 숫자 모드

Status: claimed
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
