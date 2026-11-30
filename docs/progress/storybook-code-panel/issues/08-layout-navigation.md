# 08. 예시 코드·Controls 점검: 배치·표·이동

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-08.md`다.

| 파일                                                          | story | args를 받지 않는 `render` |
| ------------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Card.stories.tsx`           | 6     | 5                         |
| `apps/docs/src/stories/components/Separator.stories.tsx`      | 6     | 5                         |
| `apps/docs/src/stories/components/Table.stories.tsx`          | 6     | 5                         |
| `apps/docs/src/stories/components/VisuallyHidden.stories.tsx` | 4     | 4                         |
| `apps/docs/src/stories/components/Breadcrumb.stories.tsx`     | 5     | 4                         |
| `apps/docs/src/stories/components/Pagination.stories.tsx`     | 5     | 5                         |
| 합계                                                          | 32    | 28                        |

예상 작업량: 중간.

## 주의할 스토리

- Pagination `WithState`: 상태를 쓴다.
- Card·Table·Breadcrumb·Pagination은 하위 Component의 조합이 사용법이다. 조합을 줄이거나 decorator로 옮기지 않는다.
- Separator·VisuallyHidden은 주변 내용이 있어야 쓰임이 보인다. 배치용 요소인지 예시의 내용인지 먼저 구분한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
