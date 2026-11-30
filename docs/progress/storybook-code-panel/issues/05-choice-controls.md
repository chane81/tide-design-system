# 05. 예시 코드·Controls 점검: 선택 컨트롤

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-05.md`다.

| 파일                                                    | story | args를 받지 않는 `render` |
| ------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Checkbox.stories.tsx` | 12    | 11                        |
| `apps/docs/src/stories/components/Radio.stories.tsx`    | 10    | 7                         |
| `apps/docs/src/stories/components/Switch.stories.tsx`   | 11    | 10                        |
| 합계                                                    | 33    | 28                        |

예상 작업량: 큼.

## 주의할 스토리

- Checkbox `Indeterminate`, Radio `Controlled`, Switch `Controlled`: 상태를 쓴다.
- Radio는 `meta.render`를 쓰는 story가 3개다. `meta.render`를 바꾸면 모두 바뀌므로 함께 비교한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
