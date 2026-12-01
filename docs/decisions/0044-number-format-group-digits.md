# `groupStyle`은 묶을 자릿수를 숫자로 받고, 기본은 묶지 않는다

근거 원칙: ③ 단순함이 유연함보다 우선한다

[ADR 0042](0042-number-format-input-react-number-format.md)에서 정한 `groupStyle`의 값(`thousand`·`wan`·`none`, 기본 `thousand`)과, [ADR 0043](0043-number-format-input-maskito.md)에서 유지한 `formatNumber` 구현 중 묶는 부분을 대체한다([티켓 21](../progress/number-input/issues/21-number-format-group-digits.md)). 나머지는 두 ADR 그대로다.

## 사용자 결정

2026-12-01 사용자 요청:

> groupStyle은 숫자 자리수로 받게 하고 (기존, thound, none, wan) 기본은 "," 표현 없는게 디폴트로 되게 해줘

- `groupStyle`은 묶을 자릿수를 숫자로 받는다. `3`은 `1,234,567`, `4`는 `123,4567`이다.
- 주지 않으면 묶지 않는다.
- `decimalPlaces` 기본값(제한 없음)은 바꾸지 않는다(사용자가 보류했다).

## 구현하며 정한 것

사용자가 따로 말하지 않아 작업하며 정했다.

- **묶는 방법:** 정수 부분만 오른쪽부터 같은 자릿수로 묶는다. 양의 정수는 모두 된다. 인도식(lakh)처럼 자릿수가 섞인 묶음은 지원하지 않는다.
- **잘못된 값:** `0`, 음수, 소수, `NaN`, `Infinity`는 오류를 내지 않고 묶지 않는다.
- **구분자:** `groupSeparator`나 `locale`만 주면 묶지 않는다. `groupStyle`을 주면 이전처럼 `groupSeparator` → `locale` → `","` 순서로 고른다. `locale`의 소수점은 `groupStyle`이 없어도 쓴다.
- **소수점 입력:** 묶지 않을 때도 묶음 구분자와 같은 글자는 소수점으로 받지 않는다. 이전의 `none`과 같은 동작이다. `de-DE`에서 `1.5`를 치면 `15`, `1.234`를 붙여넣으면 `1234`가 된다.
- **이전 값:** 문자열은 받지 않고(타입 오류) 호환 코드를 두지 않는다. 쓸 곳이 없어진 공개 타입 `NumberGroupStyle`은 제거한다.
- **`formatNumber`:** react-number-format 5.4.5는 정해진 묶음(`thousand`·`lakh`·`wan`·`none`)만 지원한다. 그래서 소수 자릿수와 부호만 맡기고, 정수는 Tide가 묶은 뒤 prefix·suffix를 붙인다. 입력 칸도 같은 함수(`libs/splitDigits.ts`)를 Maskito 5.6.1의 `thousandSeparatorPattern`에 쓴다. 번들이 커지는 Maskito는 `formatNumber`에 쓰지 않는다(ADR 0043).

## Consequences

- **호환되지 않는 변경이다.** 0.x이므로 minor로 올린다.
- `groupStyle` 없이 천 단위 쉼표를 쓰던 입력 칸과 `formatNumber`는 **타입 오류 없이 쉼표만 사라진다.** 앱에서 직접 찾아 `groupStyle`에 `3`을 줘야 한다. 바꾸는 방법은 changeset에 있다.
- 문자열 값과 `NumberGroupStyle`을 쓰던 코드는 타입 오류가 난다.
- 묶지 않는 칸에 `1,234,567`을 붙여넣어도 값은 `1234567`이다(Chromium의 실제 클립보드로 확인하고 테스트로 고정).
- `formatNumber`만 쓰는 번들이 min+gzip 약 0.2KB 커진다(측정값과 방법은 티켓 21).
