# 포맷 입력(숫자 포맷·패턴 마스크) 리서치

질문: react-number-format처럼 천 단위 구분자, prefix/suffix, 소수 자릿수, 전화번호·카드번호 같은 패턴 마스크를 받아 처리하는 입력을 Tide에 넣을지, 넣는다면 어떻게 넣을지.

확인 날짜: 2026-11-29. 근거 버전은 각 항목에 적었다.

## 1. 요구 유형

요청은 두 가지로 나뉜다. 다루는 값, 접근성, 라이브러리 지원이 서로 다르다.

| 유형            | 예                                              | 값                                                  | 칸에 보이는 글자                                          |
| --------------- | ----------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------- |
| **숫자 포맷**   | `1,234,567`, `₩1,000`, `12.50%`, `3.14`         | 숫자(`number`) 또는 숫자 문자열                     | 구분자·prefix·suffix가 붙은 문자열. 칠 때마다 바로 바뀐다 |
| **패턴 마스크** | `010-1234-5678`, `1234 5678 9012 3456`, `12/28` | 자릿수가 정해진 숫자 문자열(앞자리 `0`이 의미 있음) | 고정 틀(`###-####-####`)에 숫자를 채운 문자열             |

패턴 마스크 값은 숫자가 아니다. 전화번호를 `number`로 다루면 앞자리 `0`이 사라진다. 그래서 두 유형은 Component를 나누는 편이 맞다.

두 유형 모두 칸에 숫자가 아닌 글자(`,`, `-`, `₩`)가 들어가므로 `type="number"`를 쓸 수 없다. `type="text"` + `inputMode`가 된다(React Aria도 같은 이유로 `type: 'text'`를 쓴다. 아래 3.2).

## 2. 지금 Tide 상태

- `packages/components/src/Input/Input.tsx`: 네이티브 `<input>`을 감싸고 `type`을 그대로 넘긴다. Field 연결은 `_internal/hooks/useFieldControl`. React 19라 `ref`는 일반 prop으로 들어온다(`ComponentProps<"input">`).
- 의존성(`packages/components/package.json`, catalog): `react-aria` ^3.53.1, `react-stately` ^3.51.0, `clsx`, `tailwind-merge`. `@internationalized/number` 3.6.9가 react-aria 하위 의존으로 이미 설치돼 있다.
- [ADR 0004](../decisions/0004-react-aria-hooks-own-markup.md): 접근성 동작은 React Aria hooks, 마크업은 Tide가 직접 만든다. **외부 컴포넌트 라이브러리는 쓰지 않는 것이 기본이고, 필요해 보이면 후보와 근거를 정리해 사용자에게 묻고, 도입하면 ADR로 남긴다.** 공개 prop 이름은 `value`·`defaultValue`·`onValueChange`·`disabled`를 쓴다.
- 진행 중 티켓 [01](../progress/number-input/issues/01-number-input-spinner-ime.md): `type="number"`의 spinner를 숨기고 IME 조합 글자를 막는다. `type="text"`로 바꾸지 않는다(네이티브 숫자 검증·모바일 키패드 유지).

## 3. 후보 조사

### 3.1 react-number-format 5.4.5

출처: npm 레지스트리 메타데이터와 5.4.5 tarball의 `types/*.d.ts`·`dist/*.js`, GitHub `s-yadav/react-number-format`.

**유지 상태·라이선스**

- 최신 5.4.5(2026-03-22). 그 앞은 5.4.4(2025-04-12). 1년에 1~2번 패치가 나온다. 주간 다운로드 약 777만(2026-11-22~28), star 약 4.1k, 열린 이슈 233개.
- MIT. 의존성 없음. peer `react`·`react-dom` `^0.14 || … || ^19.0.0`(React 19 공식 범위 안).
- 5.4.5 타입은 반환형이 `React.ReactElement`다. React 19에서 전역 `JSX` 이름공간을 쓰던 문제(이슈 #877)는 이 버전 타입 선언에는 남아 있지 않다. Tide tsconfig는 `skipLibCheck: true`다.

**API(5.4.5 타입 선언 기준)**

- `NumericFormat`: `thousandSeparator`(`true`면 `,`), `decimalSeparator`, `allowedDecimalSeparators`, `thousandsGroupStyle`(`thousand`·`lakh`·`wan`·`none`), `decimalScale`, `fixedDecimalScale`, `allowNegative`, `allowLeadingZeros`, `prefix`, `suffix`.
- `PatternFormat`: `format`(예 `"###-####-####"`), `mask`, `allowEmptyFormatting`, `patternChar`(기본 `#`).
- `NumberFormatBase`: `format`·`removeFormatting`·`getCaretBoundary`·`isValidInputCharacter`·`isCharacterSame`를 직접 주는 저수준 Component. 휴대폰 번호처럼 자릿수에 따라 틀이 바뀌는 경우에 쓴다.
- hook: `useNumericFormat(props)`·`usePatternFormat(props)`는 `NumberFormatBase`에 넘길 props를 돌려준다. 순수 함수 `numericFormatter`·`patternFormatter`·`removeNumericFormat`도 공개한다(표시 전용 포맷에 쓸 수 있다).
- 공통: `value`·`defaultValue`(`number | string | null`), `valueIsNumericString`, `onValueChange(values, sourceInfo)`, `isAllowed(values)`, `customInput`, `getInputRef`, `type`(`text`·`tel`·`password`만), `displayType`(`input`·`text`), `renderText`.
- `onValueChange`의 `values`: `formattedValue`(보이는 문자열), `value`(포맷을 뺀 숫자 문자열), `floatValue`(`number | undefined`). `sourceInfo.source`는 `"event"`(사용자 입력) 또는 `"prop"`(바깥 `value`가 바뀌어 다시 포맷됨).
- `valueIsNumericString`: `value`에 `"1234.5"` 같은 숫자 문자열을 줄 때 `true`로 둬야 한다. 기본값에서는 문자열을 이미 포맷된 값으로 읽는다. controlled로 쓸 때 가장 흔한 함정이다.
- `customInput`: 타입은 `React.ComponentType<BaseType>`. 구현은 `createElement(customInput, {...inputProps, ref: getInputRef})`이고 `type`·`value`·`onChange`·`onKeyDown`·`onMouseUp`·`onFocus`·`onBlur`·`inputMode`를 넘긴다. 나머지 props는 그대로 전달된다. Tide `Input`은 React 19에서 `ref`를 prop으로 받으므로 구조상 연결된다(실제 동작은 프로토타입으로 확인해야 한다).

**caret·편집 처리**

- `getCaretBoundary`로 caret이 갈 수 있는 위치를 정하고, 키 입력·클릭(`onMouseUp`)·포커스 때 caret을 구분자 밖으로 옮긴다. `setTimeout`·`requestAnimationFrame`으로 caret을 다시 놓는다. 이 부분이 직접 구현에서 가장 어려운 곳인데 라이브러리가 맡는다.

**IME·모바일**

- `inputMode`: 마운트 뒤 iPhone·iPod가 아니면 `numeric`을 붙인다(`navigator.platform` 검사). iPhone에서는 `numeric` 키패드에 `-`가 없어서 붙이지 않는다. 사용자가 `inputMode`를 주면 그 값을 쓴다.
- **IME 조합 처리가 없다.** 빌드 결과에 `composition*`·`isComposing` 처리가 없다. 열린 이슈: #843(여러 IME에서 천 단위 구분자와 함께 이상 동작), #636(중국어 IME에서 `onValueChange`가 두 번 불림), #338(일본어 키보드). 한글 IME에 대한 이슈는 따로 없지만 같은 경로라 Tide가 막아야 한다고 보는 편이 안전하다.

**SSR·번들**

- `dist`에 `"use client"` 지시어가 없다. hook을 쓰므로 Tide 쪽 감싸는 파일이 `"use client"`를 적어야 한다(저장소 규칙과 같다).
- 크기(5.4.5 tarball에서 잰 값): ESM 원본 67KB, gzip 16KB(주석 포함, 미압축). 압축본(`react-number-format.min.js`, UMD 전체) gzip 약 6.6KB. 앱 번들에는 대략 이 정도가 더해진다. Tide의 unbundle 빌드에서는 포맷 Component를 쓰지 않는 앱 번들에서 빠진다.

### 3.2 React Aria `useNumberField` (react-aria 3.53.1, react-stately 3.51.0)

출처: 설치본 `react-aria/dist/types/src/numberfield/useNumberField.d.ts`·소스맵 원문, `react-stately` `useNumberFieldState.d.ts`.

- 이미 의존성에 있다. 추가 비용은 numberfield 모듈과 `@internationalized/number`뿐이다.
- `type: 'text'`를 쓴다(소스 주석: `$` 같은 글자를 넣으려면 `type="number"`를 쓸 수 없다). `inputMode`는 플랫폼·음수·소수 허용에 따라 `numeric`·`decimal`·`text`를 고른다.
- 값은 `number`. 포맷은 `formatOptions: Intl.NumberFormatOptions`와 locale로 한다(통화·퍼센트·단위·소수 자릿수). 입력 가능한 글자도 locale과 포맷에 맞춰 거른다(`state.validate`).
- **칠 때는 포맷하지 않고 blur·Enter 때 포맷한다**(`inputValue`는 "formatted according to formatOptions on blur"). 즉 `1234567`을 치는 동안에는 구분자가 없고 칸을 떠나야 `1,234,567`이 된다.
- 붙여넣기는 칸 전체를 바꿀 때만 직접 처리한다. 증감 버튼·화살표 키·휠 증감·min/max/step 검증, 스크린리더 안내(`announce`)를 제공한다.
- **패턴 마스크는 없다.** `Intl.NumberFormat`이 아닌 임의 글자 suffix(예: 단위 글자 직접 지정)는 `formatOptions`로 표현되는 범위만 가능하다. 원하는 모든 표기가 되는지는 확인하지 않았다(확인 불가).
- ADR 0004 방식(hook + Tide 마크업) 그대로 쓸 수 있다. Field 연결은 `labelProps`·`descriptionProps`·`errorMessageProps`를 Tide Field와 어떻게 합칠지 정해야 한다(Tide는 `useFieldControl`로 Field가 id를 정한다).

### 3.3 그 밖의 headless 라이브러리

- Base UI `@base-ui/react` 1.9.0 `NumberField`: `format: Intl.NumberFormatOptions`, `locale`, `onValueChange(value: number | null, eventDetails)`. 공식 문서 `onValueChange` 설명에 `'input-blur'`가 "formatting … occurs on blur"라고 적혀 있어 React Aria와 같은 방식(blur 때 포맷)이다. 패턴 마스크는 없다. ADR 0004에서 구조까지 라이브러리가 정한다는 이유로 이미 뺀 후보다.
- Radix Primitives: npm에 `@radix-ui/react-number-field` 패키지가 없다(레지스트리 404, 2026-11-29).

### 3.4 직접 구현할 때 어려운 곳

1. **caret 위치**: 포맷 뒤 문자열 길이가 바뀌므로(`999` → `1,000`) "몇 번째 숫자 뒤였나"를 세어 caret을 다시 놓아야 한다. 브라우저마다 `setSelectionRange` 타이밍이 다르다.
2. **삭제 시 구분자 건너뛰기**: `1,|000`에서 Backspace를 누르면 `,`가 아니라 `1`이 지워져야 한다. Delete 키와 선택 영역 삭제도 따로 다룬다.
3. **붙여넣기·자동완성**: 선택 일부를 바꾸는 붙여넣기, 포맷된 값(`₩1,000`)이나 다른 구분자가 섞인 값을 다시 파싱해야 한다.
4. **IME**: 조합 중 `onChange`가 여러 번 오고, 조합 중에 값을 바꾸면 조합이 깨지거나 글자가 남는다(티켓 01과 같은 문제).
5. **음수·소수**: `-`만 친 상태, `0.`처럼 끝나는 소수, 앞자리 0, `decimalScale` 넘는 입력을 중간 상태로 허용해야 한다.
6. **controlled 값**: 바깥 `value`(숫자)와 칸 문자열(중간 상태 포함)을 따로 들고, 바깥 값이 바뀔 때만 다시 포맷해야 한다. 아니면 caret이 끝으로 튄다.
7. **모바일 키패드**: iPhone `numeric`·`decimal` 키패드에 `-`가 없다(React Aria·react-number-format 둘 다 이를 우회한다).

react-number-format은 1·2·3·5·6·7을 다룬다(4는 없다). 1인 프로젝트에서 이를 새로 만들고 브라우저별로 검증하는 비용은 크다(ADR 0004가 완전 직접 구현을 뺀 이유와 같다).

## 4. 선택지

### A. react-number-format을 감싼 Tide Component 두 개

의존성 `react-number-format`을 catalog에 넣고, Tide Component가 `customInput={Input}`(또는 `NumberFormatBase` + `useNumericFormat`)으로 연결한다.

```tsx
// 숫자 포맷. 이름은 열린 질문 1.
<Field label="금액">
  <NumberFormatInput
    value={amount}                       // number | null
    onValueChange={(value, { formattedValue }) => setAmount(value)}
    thousandSeparator
    suffix="원"
    decimalScale={0}
  />
</Field>

// 패턴 마스크. 값은 숫자만 남긴 문자열.
<Field label="휴대폰 번호">
  <PatternInput format="###-####-####" value={phone} onValueChange={setPhone} />
</Field>
```

- 공개 API는 Tide 규칙(`value`·`defaultValue`·`onValueChange`·`size`·`invalid`·`disabled`)으로 다시 정한다. 라이브러리 prop(`valueIsNumericString`, `sourceInfo`, `customInput`, `getInputRef`)은 감싼 안에서만 쓴다. 예: `onValueChange`는 사용자 입력(`source: "event"`)일 때만 부른다.
- 장점: 칠 때 바로 포맷되고 caret·삭제·붙여넣기가 검증된 코드다. 패턴 마스크까지 한 라이브러리로 된다. 의존성이 없고 MIT, React 19 peer 범위.
- 단점: 외부 의존 추가라 ADR 0004에 따라 사용자 승인과 ADR이 필요하다. IME 처리가 없어 Tide가 조합 차단을 덧붙여야 한다(티켓 01 로직 재사용). 릴리스가 느리고 열린 이슈가 많다. `"use client"`가 없어 Tide 파일이 경계를 맡는다.
- 접근성: 칸은 `<input type="text" inputMode="numeric">`이라 스크린리더는 포맷된 문자열을 읽는다. 패턴은 `placeholder`나 Field 설명으로 형식을 알려야 한다. 증감 버튼·`spinbutton` 역할은 없다(필요하면 React Aria 쪽이다).
- 번들: 쓰는 앱에만 gzip 약 6~7KB.

### B. React Aria `useNumberField`로 `NumberField`

- 장점: 이미 있는 의존성, ADR 0004와 같은 방식. locale·`Intl.NumberFormat` 기반 통화·퍼센트, 증감 버튼·화살표 키·min/max/step·스크린리더 안내까지 된다.
- 단점: **칠 때 바로 구분자가 생기지 않는다**(blur 때 포맷). 요청한 react-number-format식 동작과 다르다. 패턴 마스크는 안 되므로 패턴은 결국 A·C·D 중 하나가 또 필요하다. `labelProps` 등을 Tide Field와 맞추는 작업이 든다.

### C. 직접 구현

- 장점: 의존성 없음, 동작을 완전히 통제. IME 처리도 처음부터 넣는다.
- 단점: 3.4의 1~7을 혼자 만들고 브라우저·모바일·IME 조합별로 검증해야 한다. 버그 위험이 가장 크다. 패턴 마스크만 직접 만들고(규칙이 단순하다) 숫자 포맷은 A·B를 쓰는 부분 구현도 가능하지만, caret·삭제 문제는 패턴에도 그대로 있다.

### D. 범위 밖으로 두고 앱에 맡김(문서 레시피만)

- Tide `Input`을 react-number-format의 `customInput`으로 넘기는 예시를 docs에 둔다. Tide 패키지에는 의존성을 넣지 않는다.
- 장점: 비용이 가장 적다. 앱이 버전을 고른다.
- 단점: IME 차단, `onValueChange` 이름·값 형태, `valueIsNumericString` 함정을 앱마다 다시 겪는다. 디자인 시스템이 동작을 보장하지 않는다.

### 비교

|     | 칠 때 포맷 | 패턴 마스크 | IME              | 의존성        | 작업량 |
| --- | ---------- | ----------- | ---------------- | ------------- | ------ |
| A   | 된다       | 된다        | Tide가 덧붙임    | 추가(ADR)     | 중     |
| B   | blur 때    | 안 됨       | Tide가 확인 필요 | 기존          | 중     |
| C   | 직접       | 직접        | 직접             | 없음          | 대     |
| D   | 앱 몫      | 앱 몫       | 앱 몫            | Tide에는 없음 | 소     |

## 5. 티켓 01(`type="number"`)과의 관계

- 서로 다른 Component로 둔다. `<Input type="number">`는 **포맷 없는 숫자**(수량, 나이, step·min/max가 의미 있는 값)용으로 남고 티켓 01 결정(네이티브 `type="number"` 유지)은 그대로다. 포맷 입력은 `type="text"` + `inputMode`이므로 `Input`의 `type` 변형이 아니라 별도 Component다. 그래서 티켓 01 결정과 충돌하지 않는다.
- spinner 숨김 CSS는 `type="number"`에만 해당하고 포맷 입력과 무관하다.
- **IME 조합 차단은 겹친다.** 포맷 입력도 한글 조합 글자를 막아야 한다. 티켓 01이 만든 로직(지금은 Input 전용)을 포맷 Component가 쓰기 시작하는 시점에 `_internal/hooks/`로 올린다(구조 규칙 3번, 처음부터 올리지 않는다). 티켓 01 구현에는 영향을 주지 않는다.
- 문서에서 둘을 고르는 기준을 적는다: 포맷이 필요하거나 앞자리 0이 의미 있으면 포맷 Component, 아니면 `type="number"`.

## 6. 권고

**A: react-number-format 5.4.x를 감싼 Tide Component(숫자 포맷 하나, 패턴 마스크 하나)를 만든다.** 단, ADR 0004에 따라 사용자 승인 후 ADR을 먼저 쓰고, 구현 전에 프로토타입으로 두 가지를 확인한다: (1) `customInput={Input}`으로 Field 연결·ref·`size`/`invalid`가 그대로 동작하는지, (2) 한글 IME 조합 중 caret·값이 깨지지 않게 조합 차단을 덧붙일 수 있는지.

이유:

- 요청한 동작(칠 때 바로 구분자, prefix/suffix, 패턴 마스크)을 모두 채우는 후보는 A뿐이다. B는 blur 때만 포맷하고 패턴이 없다.
- 가장 어려운 caret·삭제·붙여넣기·controlled 처리를 검증된 코드에 맡긴다. 의존성이 없고 MIT, React 19 peer 범위, 앱 번들 증가는 쓰는 앱에만 수 KB다.
- 라이브러리 이름과 prop을 감싼 안에 가두면 공개 API는 Tide 규칙(`value`·`onValueChange`)을 따르고, 나중에 라이브러리를 바꿔도(B·C) 공개 계약은 유지된다.
- 라이브러리에 없는 IME 처리는 티켓 01 로직을 승격해 메운다. Tide가 보장해야 할 차이가 바로 이것이라 D(앱에 맡김)보다 낫다.

사용자가 외부 의존 추가를 원하지 않으면 차선은 D(레시피만)이고, 증감 버튼·locale 통화가 더 중요하면 B다.

## 7. 열린 질문

1. 외부 의존(react-number-format) 추가를 승인하는가? 승인하면 ADR을 새로 쓴다.
2. Component 이름: `NumberFormatInput`/`PatternInput`, `NumericInput`/`MaskedInput`, 아니면 Input 한 Component에 `format` prop을 더하는가(별도 Component를 권한다: `type`과 섞이지 않는다)? GLOSSARY에 올릴 이름이 필요하다.
3. 숫자 포맷의 `value` 형태: `number | null`(권고, 큰 수·정밀 소수는 손실) 또는 숫자 문자열?
4. 패턴 마스크의 `value`: 숫자만 남긴 문자열(`01012345678`, 권고) 또는 포맷된 문자열?
5. 처음 범위: 천 단위 구분자·prefix/suffix·소수 자릿수·음수 허용, 패턴은 고정 틀만? 휴대폰처럼 자릿수에 따라 틀이 바뀌는 경우(`NumberFormatBase` 필요)도 처음부터 넣는가?
6. 한국어 단위(`만`) 구분(`thousandsGroupStyle: "wan"`)이나 locale별 구분자가 필요한가? 필요하면 B(`Intl.NumberFormat`) 쪽 비중이 커진다.
7. 증감 버튼·화살표 키 증감이 포맷 입력에도 필요한가? 필요하면 A에 직접 더하거나 B를 다시 본다.
8. 표시 전용 포맷(표·카드의 금액 글자)도 같은 규칙으로 줄 것인가? react-number-format의 `numericFormatter`를 쓸 수 있지만, 표시 전용은 `Intl.NumberFormat`으로 충분할 수 있다.

## 출처

- npm `react-number-format` 레지스트리 메타데이터·5.4.5 tarball(`types/*.d.ts`, `dist/react-number-format.es.js`, `dist/react-number-format.min.js`), 2026-11-29 확인.
- GitHub `s-yadav/react-number-format` 이슈 #843, #636, #338, #877.
- react-aria 3.53.1 `numberfield/useNumberField`(설치본 타입·소스맵 원문), react-stately 3.51.0 `useNumberFieldState` 타입.
- Base UI NumberField 문서 https://base-ui.com/react/components/number-field (`@base-ui/react` 1.9.0).
