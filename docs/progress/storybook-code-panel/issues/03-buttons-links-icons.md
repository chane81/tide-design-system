# 03. 예시 코드·Controls 점검: 버튼·링크·아이콘

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-03.md`다.

| 파일                                                      | story | args를 받지 않는 `render` |
| --------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Button.stories.tsx`     | 15    | 4                         |
| `apps/docs/src/stories/components/IconButton.stories.tsx` | 13    | 3                         |
| `apps/docs/src/stories/components/Link.stories.tsx`       | 8     | 1                         |
| `apps/docs/src/stories/foundations/Icons.stories.tsx`     | 5     | 5                         |
| 합계                                                      | 41    | 13                        |

Icons의 수에는 `Search`가 들어 있지 않다. 예상 작업량: 중간.

## 주의할 스토리

- Button·IconButton `Loading`: 상태를 쓴다. 기준 4번으로 할지 먼저 판단한다.
- Button·IconButton·Link에는 args를 받는 render가 많다(9·6·5곳). 감싸는 요소와 `{...args}` 뒤의 중복 prop을 확인한다.
- Icons: `Search`는 고치지 않는다. meta에 `component`가 없으므로 args 예시보다 기준 3번을 먼저 검토한다. 안쪽 배치용 요소는 그대로 둔다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
