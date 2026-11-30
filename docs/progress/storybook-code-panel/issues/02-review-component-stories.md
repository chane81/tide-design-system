# 02. 예시 코드·Controls 기준 확정과 시범

Status: resolved
Type: task
Blocked by: 01

## 문제

Code 탭을 켜면 스토리 코드가 그대로 예시가 된다. 그런데 코드만 보고 따라 쓸 수 없는 스토리와, Controls를 바꿔도 예시가 바뀌지 않는 스토리가 있다.

## 범위

Input·Combobox·NumberFormatInput을 시범으로 고치고, 나머지 스토리에 적용할 기준을 정한다. 나머지 스토리는 03~10번 티켓에서 고친다.

## 기준

2026-11-30 사용자 결정. 자동으로 만든 코드를 쓰되 봐야 할 Component만 나오게 하고, 예시에 쓴 props 값은 Controls에도 보이게 한다. 자동 코드로 사용법이 드러나지 않는 예시에만 `docs.source.code`에 코드를 따로 적는다. `docs.source.transform`은 쓰지 않는다.

1. **감싸는 요소는 decorator로 옮긴다.** 바깥 배치용 `div`와 예시의 주제가 아닌 Field가 대상이다. React에서 decorator는 예시 코드에 나오지 않는다(`excludeDecorators`는 효과가 없다). render에는 보여 줄 Component만 남기고, 그럴 수 있으면 render를 없앤다. Field 자체를 보여 주는 예시에서는 Field를 남긴다. decorator는 필요한 스토리에만 붙인다. 폭 class와 Field로 감쌀 때는 `apps/docs/src/libs/inField.tsx`를 고치지 않고 쓴다. 다른 배치는 그 스토리 파일에 적는다.
2. **대표 Component의 props를 보여 주는 예시:** 값을 story `args`에 둔다. Code에 그 Component만 나오고 Controls와 함께 바뀌어야 한다. `{...args}` 뒤에 같은 prop을 다시 적지 않는다.
3. **상태가 없는 비교·조합 예시:** `docs.source.type: "dynamic"`으로 렌더된 JSX를 보인다. 바깥 배치 요소는 decorator로 옮기고 render는 Fragment로 둔다. 의미 있는 조합은 남기고, Controls는 숨긴다(`controls: { disable: true }`). 안쪽 배치용 `div`와 label용 Field는 그대로 둔다. 코드에 `&quot;`가 보이면 화면의 뜻은 그대로 두고 큰따옴표가 없는 문구로 바꾼다.
4. **자동 코드로 사용법이 드러나지 않는 예시:** 같은 내용을 비제어 args 예시로 보여 줄 수 있으면 먼저 그렇게 바꾼다. 상태 코드, 값 출력, 함수 호출이 주제라 그럴 수 없으면 아래 「따로 적는 코드」대로 적고 Controls를 숨긴다.
5. 화면에 보이는 예시의 모양, play 테스트, Docs 설명을 유지한다. play가 기대하는 글자는 `args`에서 읽고, 검증을 약하게 만들지 않는다.
6. 주제와 관계없는 공통 args는 빼고 argTypes의 기본값 표시로 둔다. Controls의 size가 처음에 선택되지 않아도 되므로 공통 `size="md"`를 다시 넣지 않는다. 달라진 Controls 표시와 값을 바꿔도 예시가 안 바뀌는 prop(`defaultValue` 등)을 묶음 티켓의 Comments에 적는다.

### 따로 적는 코드

- **형식:** import로 시작하고 `export function Example()` 하나로 감싼다. 상태가 없는 예시도 같다. 반환 타입과 `"use client"`는 적지 않는다.
- **위치:** 그 스토리 바로 위에 `const <스토리 이름(camelCase)>Code` 문자열로 두고, 첫 줄과 마지막 줄에 빈 줄을 넣지 않는다. 코드 안의 백틱과 `${`는 `\`로 이스케이프한다. 공용 파일이나 공용 함수를 만들지 않는다.
- **연결:** `docs: { source: { code: …, language: "tsx" } }`. `type: "dynamic"`과 함께 쓰지 않는다. 10.6.6은 dynamic이면 `code`가 있어도 자동 코드를 만든다.
- **남길 것:** 핵심 Component, props, 상태 코드. 값 출력이나 `formatNumber` 호출이 주제면 class 없는 요소로 최소한만 남긴다.
- **이름(label):** 그대로 복사해도 접근 가능한 이름이 있어야 한다. 접근성이 미려함보다 우선한다.
  - Field로 label을 주는 입력 Component(Input, Textarea, Select, Combobox, NumberFormatInput)는 Field를 남긴다. label은 그 스토리의 render와 같게 하고, description은 사용법을 이해하는 데 필요할 때만 남긴다.
  - 다른 방법으로 이름을 주는 Component는 그 방법을 쓰고 불필요한 Field를 더하지 않는다. Checkbox·Radio·Switch는 children, IconButton은 `aria-label`, Dialog는 `DialogTitle`이다. RadioGroup·CheckboxGroup은 render를 따라 `<Field label="…" group>`이나 `aria-label`·`aria-labelledby`를 쓴다. 여기 없는 Component는 구현을 확인한다.
  - 이 기준은 따로 적는 코드에만 쓴다. 자동 코드에서는 기준 1번대로 주제가 아닌 Field를 decorator로 옮긴다.
- **뺄 것:** 스토리 객체, 배치용 `div`, class, 확인용 출력.
- **복사해서 쓸 수 있게:** 값은 코드 안에 적고, 쓰는 이름은 모두 정의하거나 import한다. `…`로 생략하지 않는다. 긴 옵션 목록은 줄여도 되지만 핵심 props와 값은 화면의 예시와 같아야 한다.

```tsx
// 자동 코드로 사용법이 드러나지 않아 따로 적는다. 아래 render와 props·값을 맞춘다.
const controlledCode = `import { Field, Input } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [value, setValue] = useState("");

  return (
    <Field label="닉네임" description={\`\${value.length}/12자\`}>
      <Input maxLength={12} value={value} onChange={(event) => setValue(event.target.value)} />
    </Field>
  );
}`;

export const Controlled: Story = {
  name: "제어 입력",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: controlledCode, language: "tsx" } },
  },
  // 화면에 그리는 render는 그대로 둔다.
};
```

### 확인

- 모든 스토리의 Code 탭과 Docs의 "Show code"가 같은지 본다. 따로 적은 코드는 적은 그대로 나오는지 보고, Storybook 빌드본에서도 하나 이상 확인한다.
- 고치기 전과 화면을 픽셀로 비교하고, 달라진 것은 직접 보고 이유를 적는다.
- typecheck는 문자열을 검사하지 못한다. 따로 적은 코드를 모두 커밋하지 않는 임시 `.tsx`로 `apps/docs/src` 아래에 옮겨 `pnpm --filter @tide-design/docs typecheck`를 돌리고 지운다. 이름이 필요한 요소는 그 코드를 브라우저에서 렌더해 접근 가능한 이름도 확인한다.
- 빌드본과 dev의 자동 코드를 비교해 Component 이름까지 같은지 본다. 빌드할 때만 이름이 바뀔 수 있어 dev만 보면 놓친다([티켓 11](11-keep-component-names.md)).
- 문서의 a11y 검사와 play 테스트를 통과한다. 확인하지 못한 것은 "확인 못 함"으로 적는다.

### 묶음 작업 규칙

- 자기 티켓의 파일만 고친다. 스토리를 추가하거나 이름을 바꿔 같은 이름의 MDX를 고쳐야 하면 그 MDX까지만 고친다. 다른 묶음의 파일, `inField.tsx` 같은 공용 파일, 이 티켓은 고치지 않는다. 공용 코드를 바꿔야 하면 멈추고 자기 티켓의 Comments에 적는다.
- docs changeset(patch)은 `.changeset/storybook-example-code-<티켓 번호>.md`로 만든다(예: `storybook-example-code-03.md`).
- 결과는 자기 티켓의 Comments에만 적는다.

## 남은 수 (2026-11-30, main `d97b9bc`)

시범 3개를 뺀 값이다. AST(`@babel/parser`)로 story 객체의 `render`를 셌다. 이름 있는 `function` render와 다른 함수를 부르는 render를 포함하고, 파일 맨 위 함수를 가리키는 이름은 따라가서 셌다. `meta.render`(Radio·Textarea)는 story마다 세지 않았다.

| 항목                               | 파일 | args를 받지 않는 `render` |
| ---------------------------------- | ---- | ------------------------- |
| 남은 `*.stories.tsx` 전체          | 35   | 192                       |
| Component                          | 29   | 169                       |
| Icons(`Search` 제외)               | 1    | 5                         |
| **대상(03~10번)**                  | 30   | 174                       |
| 대상이 아닌 Foundation 파일        | 5    | 17                        |
| 대상이 아닌 스토리(Icons `Search`) | —    | 1                         |

- Icons는 앱이 쓰는 아이콘의 사용 예시라 대상에 넣는다. `Search`는 사이드바에서 숨긴 문서용 스토리라 뺀다.
- Color·Motion·Shape·Stacking·Typography는 문서 앱 전용 Component만 그린다. 앱에서 따라 쓸 코드가 아니므로 뺀다.
- args를 받는 `render`도 감싸는 요소와 `{...args}` 뒤의 중복 prop을 확인해야 하므로, 묶음 티켓에는 전체 story 수도 적는다.

## Comments

- 2026-11-30 시범: Input·Combobox·NumberFormatInput (에이전트)
  - 공통: 폭 class와 Field로 감싸는 decorator는 세 파일이 함께 써서 `apps/docs/src/libs/inField.tsx`에 뒀다.
  - 처리 방식(번호는 위 기준):

    | Component         | 2번(args)                                                  | 3번(dynamic)                 | 4번(원래 코드)                        |
    | ----------------- | ---------------------------------------------------------- | ---------------------------- | ------------------------------------- |
    | Input             | 기본, 오류, 비활성, 읽기 전용, Do, Don't                   | size, type                   | 제어 입력                             |
    | Combobox          | 기본, 결과 없음, 묶음·비활성 옵션, Do, Don't               | size                         | 제어, 폼 제출과 오류                  |
    | NumberFormatInput | 기본, 만 단위, 휴대폰, 지역번호도 받는 전화번호, Do, Don't | 숫자 모드 옵션, locale, size | 값 받기, 카드번호와 digits, 표시 전용 |

  - 원래 코드로 남긴 이유: 제어·폼·값 받기·카드번호는 상태 코드나 화면 출력이 주제다. 표시 전용은 상태가 없지만, 렌더된 JSX에는 `formatNumber` 호출 대신 결과 글자만 남으므로 원래 코드로 둔다. 이 스토리들은 `name`·`parameters`를 포함한 스토리 객체 전체가 보인다.
  - 휴대폰·지역번호: 비제어로 바꿔 화면의 `digits: …` 줄이 빠졌다. 앞자리 0이 든 `digits` 예는 MDX 문장에 적었다. 화면에서 `digits`를 보는 예시는 값 받기와 카드번호다.
  - 공통 args의 `size`를 빼서 세 Component의 Controls에서 size가 처음에 선택되어 있지 않다(화면은 기본값 `md`). NumberFormatInput의 `suffix`·`decimalPlaces`는 필요한 스토리의 args로 옮겼다.
  - 옵션 상수를 children으로 넣으면 `<React.Fragment key=".0">`가 코드에 섞여, Combobox args 예시는 옵션을 render에 바로 적었다. size 예시의 Combobox 옵션은 12개에서 2개로 줄였다(닫힌 상태의 화면은 같다).
  - `defaultValue`는 Controls와 Code에서만 바뀌고 화면은 그대로다(처음 한 번만 읽는다). 배열 `mask`는 Controls에서 object로 보인다.
  - 결과 없음: Controls에 값이 보이고, 바꾸면 Code도 바뀐다. Controls로 포커스가 옮겨지면 목록이 닫히므로 입력창에 다시 쳐야 새 문구가 보인다. 값을 바꿔도 play는 저절로 다시 돌지 않고, Rerun하면 `args`의 새 문구로 통과한다.
  - 화면 비교(Chromium, 고치기 전과 픽셀 비교): 29개 중 27개가 같다. 다른 2개는 `digits` 줄을 뺀 휴대폰·지역번호다. 29개 모두 Code 탭과 "Show code"가 같다.
  - `"dynamic"` 코드의 남은 점: 안쪽 배치용 `div`(Input·Combobox size)는 그대로 보이고, 큰따옴표가 든 글자는 `&quot;`로 나온다(locale 예시).
- 2026-11-30 기준 확정 (에이전트)
  - 위 시범 Comments에서 「원래 코드」로 남긴 6개에 코드를 따로 적었다: Input 제어 입력, Combobox 제어·폼 제출과 오류, NumberFormatInput 값 받기·카드번호와 digits·표시 전용. 처음에는 쓰지 않기로 한 `docs.source.code`를 이런 예시에만 쓴다.
  - 새 예시 NumberFormatInput 「앞자리 0을 지키는 digits」(`LeadingZero`)를 더하고 MDX의 휴대폰 번호 예시 다음에 넣었다. 제어 `value`에 문자열 `digits`를 다시 넘긴다. 상태 코드가 주제라 코드를 따로 적었다. 휴대폰·지역번호 예시는 그대로다.
  - locale 예시의 설명을 `locale: de-DE`, `locale: fr-FR`, `groupSeparator: 공백 한 칸`으로 바꿔 코드의 `&quot;`를 없앴다. 안쪽 배치용 `div`와 label용 Field는 그대로 둔다.
  - Field는 글자 수를 보이는 Input 제어 입력과 오류·비활성을 보이는 Combobox 폼 예시에만 남겼다. 그래서 다른 Combobox·NumberFormatInput 입력 예시의 코드에는 label이 없다.
  - 옵션 확인: 설치본 10.6.6의 `addon-docs`에서 Code 탭과 Docs 모두 `source.code`를 먼저 쓰고 `language`도 읽는다(기본값 `jsx`, 타입에 `tsx`가 있다). context7에는 10.6.6 문서가 없어 설치본을 기준으로 했다.
  - 화면 확인(Chromium, 빌드본): 30개 스토리 모두 Code 탭과 "Show code"가 같다. 고치기 전과 비교할 수 있는 29개 중 코드가 바뀐 것은 따로 적은 6개와 locale뿐이고, 픽셀이 다른 것은 설명 글자를 바꾼 locale뿐이다. dev에서도 30개의 두 코드가 같다. 따로 적은 7개는 빌드본과 dev 모두 적은 문자열 그대로 나온다.
  - 새 예시는 처음에 `010-1234-5678`과 `01012345678`이 보인다. 끝 네 자리를 지우고 `9999`를 치거나, 모두 지우고 `01098765432`를 쳐도 앞자리 0이 남는다.
  - 타입 검사: 화면에 나온 코드 7개를 임시 `.tsx`로 옮겨 문서 앱의 strict 설정으로 통과했다. 파일은 지웠다.
  - 확인 못 함: 실제 OS 한글 입력기, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기.
  - 자동 검사 제안(만들지 않음): 예시를 실제 `.tsx` 파일로 두고 `?raw`로 읽어 `source.code`에 넣으면 typecheck가 함께 검사한다. 파일이 늘고 위치 규칙이 필요하다.
- 2026-11-30 사용자 결정: 따로 적는 코드의 입력 Component에는 Field를 남긴다 (에이전트)
  - 바로 위 「기준 확정」의 Field 기준을 바꾼다. 접근성이 미려함보다 우선하므로, 복사한 코드에도 접근 가능한 이름이 있어야 한다. 자동 코드의 기준은 그대로다.
  - Combobox 제어와 NumberFormatInput 값 받기·앞자리 0을 지키는 digits·카드번호와 digits의 코드에 render와 같은 label의 Field를 넣었다. 앞자리 0 예시의 description은 코드로 알 수 있어 뺐다. Input 제어 입력과 Combobox 폼에는 이미 Field가 있고, 표시 전용에는 입력 칸이 없다. render와 자동 코드는 바꾸지 않았다.
  - 확인(Chromium, 빌드본): 따로 적은 7개 모두 Code 탭과 "Show code"에 적은 그대로 나온다. 화면에 나온 코드를 임시 `.tsx`로 옮겨 strict 타입 검사를 통과했다. 같은 파일을 렌더하니 입력 칸이 있는 6개에서 접근 가능한 이름이 모두 label과 같았다. 임시 파일은 지웠다.
  - 확인 못 함: 실제 스크린리더, Chromium 밖의 브라우저.
- 2026-11-30 사용자 결정: 빌드본에서도 Component 이름을 지킨다 (에이전트)
  - 원인: 자동 코드는 `displayName`과 docgen 정보가 없으면 함수 이름을 쓴다. 빌드할 때 이 이름이 압축되어 아이콘과 `ComboboxItem`·`ComboboxSection`·`SelectItem` 등이 `<yq />`, `<U>`처럼 나왔다.
  - 결정: 문서 앱 빌드에 `keepNames`를 켠다. 설정과 결과는 [티켓 11](11-keep-component-names.md)에 있다. 「확인」에 빌드본과 dev의 이름 비교를 더했다.
  - 시범에서 놓친 이유: 빌드본에서는 Code 탭과 "Show code"가 같은지만 봤는데, 둘 다 같은 자동 코드라 이름이 함께 깨졌다. 빌드본과 dev의 코드는 서로 비교하지 않았다. 그래서 시범의 Combobox 자동 코드 예시 6개가 깨진 채 머지됐다. Input과 NumberFormatInput 예시에는 깨진 이름이 없었다.
