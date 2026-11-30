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
