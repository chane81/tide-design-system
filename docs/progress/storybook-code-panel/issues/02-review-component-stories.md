# 02. 나머지 스토리의 예시 코드·Controls 점검

Status: ready-for-agent
Type: task
Blocked by: 01

## 문제

Code 탭을 켜면 스토리 코드가 그대로 예시가 된다. 그런데 코드만 보고 따라 쓸 수 없는 스토리와, Controls를 바꿔도 예시가 바뀌지 않는 스토리가 있다.

## 범위

2026-11-30 사용자 결정. 자동으로 만든 코드를 쓰되 봐야 할 Component만 나오게 하고, 예시에 쓴 props 값은 Controls에도 보이게 한다. `docs.source.code`·`transform`은 쓰지 않는다.

1. **감싸는 요소는 decorator로 옮긴다.** 배치용 `div`와 예시의 주제가 아닌 Field가 대상이다. React에서 decorator는 예시 코드에 나오지 않는다(`excludeDecorators`는 효과가 없다). render에는 보여 줄 Component만 남기고, 그럴 수 있으면 render를 없앤다. Field 자체를 보여 주는 예시에서는 Field를 남긴다. decorator는 필요한 스토리에만 붙인다.
2. **대표 Component의 props를 보여 주는 예시:** 값을 story `args`에 둔다. Code에 그 Component만 나오고 Controls와 함께 바뀌어야 한다. `{...args}` 뒤에 같은 prop을 다시 적지 않는다.
3. **상태가 없는 비교·조합 예시:** `docs.source.type: "dynamic"`으로 렌더된 JSX를 보인다. 바깥 배치 요소는 decorator로 옮기고 render는 Fragment로 둔다. 의미 있는 조합은 남기고, Controls는 숨긴다(`controls: { disable: true }`).
4. **상태가 있는 예시:** 같은 내용을 비제어 args 예시로 보여 줄 수 있으면 그렇게 바꾼다. 상태 코드나 화면 출력이 주제면 원래 코드를 그대로 두고 Comments에 적는다.
5. 화면에 보이는 예시의 모양, play 테스트, Docs 설명을 유지한다. play가 기대하는 글자는 `args`에서 읽고, 검증을 약하게 만들지 않는다.
6. Code 탭과 Docs의 "Show code"를 모두 확인한다. 주제와 관계없는 공통 args는 빼고 argTypes의 기본값 표시로 둔다. 달라진 Controls 표시와 값을 바꿔도 예시가 안 바뀌는 prop(`defaultValue` 등)을 Comments에 적는다.

**진행 순서:** Input·Combobox·NumberFormatInput만 먼저 시범으로 고치고(`feat/storybook-story-args`), 사용자가 결과를 본 뒤 나머지를 한다.

## 현재 수 (2026-11-30, main `d5e08a4`)

정규식으로 센 값이라 작업 전에 파일을 열어 확인한다.

| 항목                                                    | 수            |
| ------------------------------------------------------- | ------------- |
| `*.stories.tsx` 파일                                    | 37            |
| `render`를 쓰는 파일                                    | 37            |
| 인자를 받지 않는 `render`(args를 쓰지 않음)             | 203곳, 37파일 |
| 파일 맨 위 상수(`meta` 제외)를 스토리에서 가리키는 파일 | 16            |

상수를 가리키는 파일: Avatar, Badge, Button, Checkbox, Combobox, IconButton, Input, Link, Progress, Radio, Select, Switch, Table, Tag, Textarea, Icons. `const`로 시작하는 것만 셌으므로 파일 맨 위 `function`으로 만든 예시(`render: () => <ControlledExample />` 등)는 따로 본다.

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
