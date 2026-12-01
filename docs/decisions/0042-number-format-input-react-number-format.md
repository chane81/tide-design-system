# 숫자 포맷 입력은 react-number-format을 감싼 `NumberFormatInput` 하나로 둔다

> **ADR 0043으로 일부 대체됨(2026-11-30)**: [NumberFormatInput의 입력 처리를 Maskito로 바꾼다](0043-number-format-input-maskito.md). 입력 처리에 react-number-format을 쓰는 결정, 조합 처리(`useNumberCompositionGuard`), 「`fixedDecimalPlaces`는 blur 때 채운다」는 더 이상 맞지 않다. 공개 Component 하나, 공개 prop 이름, 콜백 형태, `formatNumber`는 그대로다.

> **ADR 0044로 일부 대체됨(2026-12-01)**: [`groupStyle`은 묶을 자릿수를 숫자로 받고, 기본은 묶지 않는다](0044-number-format-group-digits.md). `groupStyle`의 값과 기본값, `formatNumber`가 묶는 방법이 바뀌었다.

근거 원칙: ① 접근성이 미려함보다 우선한다, ③ 단순함이 유연함보다 우선한다

칠 때 바로 천 단위 구분자를 넣고 prefix·suffix·소수 자릿수·패턴 틀(전화·카드번호)을 다루는 입력을 Tide에 둔다. caret 위치, 구분자 건너뛰는 삭제, 붙여넣기, 제어 값 동기화를 직접 만들면 브라우저별 버그를 혼자 감당해야 한다([리서치](../research/number-format-input.md) 3.4). 그래서 [ADR 0004](0004-react-aria-hooks-own-markup.md)의 「외부 컴포넌트 라이브러리는 쓰지 않는 것이 기본」의 예외로 `react-number-format`을 들인다(사용자 승인 2026-11-30).

## 결정

- **의존성:** `react-number-format` ^5.4.5(MIT, 의존성 없음, peer React ^19 포함). catalog에 넣고 `@tide-design/components`가 `"catalog:"`로 쓴다. 5.4.5는 2026-03-22 배포라 `minimumReleaseAge`(1440분)를 그대로 만족한다.
- **공개 Component는 `NumberFormatInput` 하나.** `mask`가 없으면 숫자 모드, 있으면 패턴 모드다. 모드별 props는 타입 유니온으로 섞이지 않게 막는다(패턴 모드에 `prefix` 등을 주면 타입 오류). `Input`에 prop을 더하지 않는다. `<Input type="number">`는 타입에서 뺀다(숫자는 이 Component가 맡는다, [티켓 07](../progress/number-input/issues/07-input-type-number-removal.md)).
- **라이브러리 이름은 감싼 안에만 둔다.** `customInput`·`getInputRef`·`valueIsNumericString`·`sourceInfo`·`format`·`thousandSeparator`·`decimalScale`는 밖에 내보내지 않는다. 공개 이름은 `value`·`defaultValue`·`onValueChange`·`size`·`invalid`·`mask`·`decimalPlaces`·`fixedDecimalPlaces`·`allowNegative`·`groupStyle`·`groupSeparator`·`decimalSeparator`·`locale`·`prefix`·`suffix`다.
  - 패턴 prop 이름은 `mask`다. `pattern`은 네이티브 `<input pattern>`(정규식 검증)과 뜻이 달라 겹치지 않게 했고, `format`은 라이브러리 이름이다.
- **값 콜백:** `onValueChange(values: { value: number | null; formattedValue: string; digits: string })`. 객체 하나를 넘긴다. 사용자 입력(라이브러리 `source: "event"`, blur 보정 포함)일 때만 부른다. 바깥 `value`가 바뀌어 다시 포맷한 경우는 부르지 않는다.
  - 2026-11-30 사용자 결정으로 인자 세 개(`value`, `formattedValue`, `digits`)에서 객체 하나로 바꿨다. 필요한 값만 꺼내 쓰게 해 안 쓰는 앞 인자를 적지 않아도 된다. 이전 형태는 함께 지원하지 않는다([티켓 11](../progress/number-input/issues/11-number-format-input-values-object.md)).
  - 숫자 모드 `digits`: 부호 `-`와 소수점 `.`을 포함한 숫자 문자열. 구분자·prefix·suffix는 빠지고, 소수점은 `decimalSeparator`와 상관없이 `.`이다(`"-1234.5"`). 친 중간 상태(`"-"`, `"1."`)도 그대로 온다.
  - 패턴 모드 `digits`: 숫자만(`"01012345678"`). `value`는 `Number(digits)`라 앞자리 0이 빠지고 `Number.MAX_SAFE_INTEGER`를 넘는 자릿수는 정확하지 않다.
- **제어 `value`:** 숫자 모드는 `number | null`. 패턴 모드는 `number | string | null`이고 문자열은 `digits` 형태다. 앞자리 0을 넘길 방법이 문자열뿐이라 패턴 모드만 넓혔다. 새 prop을 더하지 않아 공개 API가 늘지 않는다.
  - 사용자가 친 값이 그대로 되돌아오면(`value`가 마지막으로 알린 값과 같으면) 앞서 알린 `digits`로 칸을 그린다. 그래서 `-`·`1.`·앞자리 0이 제어 입력에서도 지워지지 않는다.
- **IME:** 라이브러리에 조합 처리가 없어 `NumberFormatInput/hooks/useNumberCompositionGuard`가 조합 중 글자를 지운다(쓰는 곳이 하나라 `_internal`로 올리지 않는다).
- **가변 틀:** `mask`에 배열을 주면 입력한 자릿수를 담는 가장 짧은 틀을 고른다(`["###-###-####", "###-####-####"]`). 라이브러리 `PatternFormat` 대신 `NumberFormatBase`에 Tide의 틀 함수를 넘긴다. 비어 있는 자리 앞의 고정 글자는 그리지 않아 Backspace가 `-`에 걸리지 않는다.
- **표시 전용 포맷은 `formatNumber(value, options)` 함수로 `@tide-design/components`에 둔다.** 옵션 타입(`NumberFormatOptions`)과 변환 코드를 입력과 함께 써서 같은 옵션이면 같은 글자가 나온다(테스트로 고정).
  - 함수로 둔다: 표 셀 글자, `aria-label`, 문자열 조합 어디서든 쓴다. Component로 감싸면 `<span>` 하나 외에 더할 것이 없다.
  - components에 둔다(구조 규칙 4·5번): 같은 결과의 근거가 react-number-format의 `numericFormatter`와 Tide 틀 함수이고, 이 코드의 주인은 `NumberFormatInput`이다. foundation은 React·DOM 없이 설명되는 Token·색 계산 자리이고, React peer를 가진 라이브러리를 들이면 그 조건이 깨진다.
  - 파일은 `NumberFormatInput/libs/formatNumber.ts`이고 진입점이 이름을 골라 재수출한다(`cn`과 같은 방식). `"use client"`를 적지 않아 서버 컴포넌트에서도 부른다.
- 증감 버튼·화살표 키 증감은 넣지 않는다.

## 고려한 대안

- **React Aria `useNumberField`:** 이미 의존성이지만 blur 때만 포맷하고 패턴 틀이 없다.
- **Component 두 개(숫자 포맷·패턴):** 리서치 권고였으나 사용자 결정으로 하나로 합쳤다. 값 콜백 형태가 같고(`value`·`formattedValue`·`digits`), 앱 개발자가 고를 이름이 하나라 찾기 쉽다.
- **직접 구현, 앱에 맡김(문서 레시피):** 리서치 4절.

## Consequences

- 쓰는 앱 번들에만 gzip 약 6~7KB가 더해진다(unbundle 빌드).
- 라이브러리 dist에 `"use client"`가 없어 Tide의 Component 파일이 직접 적는다.
- 라이브러리는 사용자 `onFocus`를 `setTimeout` 뒤에 부른다(caret 보정 때문). 포커스 스타일은 CSS라 영향이 없다.
- 폼 제출 값(`name`)은 화면 글자(`"1,234"`)다. 숫자로 제출하려면 앱이 `onValueChange`의 `value`나 `digits`를 쓴다.
- 라이브러리를 바꿔도 공개 이름은 Tide 것이라 계약은 유지된다.
