# 02. 나머지 스토리의 예시 코드·Controls 점검

Status: ready-for-agent
Type: task
Blocked by: 01

## 문제

Code 탭을 켜면 스토리 코드가 그대로 예시가 된다. 그런데 코드만 보고 따라 쓸 수 없는 스토리와, Controls를 바꿔도 예시가 바뀌지 않는 스토리가 있다.

## 범위

- **스토리 밖 상수 참조:** 값이 짧으면 스토리 안에 직접 적는다. 목록 데이터나 여러 값을 나열하는 상수처럼 밖에 두는 편이 읽기 쉬운 것은 그대로 둘 수 있다. 파일마다 판단해 Comments에 남긴다.
- **args를 쓰지 않는 render:** story `parameters`에 `controls: { disable: true }`를 넣어 Controls 패널을 숨긴다(Storybook 10.6.6 타입 `ControlsParameters`). Docs의 props 표(`ArgTypes`)는 그대로인지 확인한다.
- NumberFormatInput은 숫자 Input 작업의 티켓 08에서 따로 다룬다.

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
