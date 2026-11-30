# 07. 예시 코드·Controls 점검: 상태 알림과 로딩

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-07.md`다.

| 파일                                                    | story | args를 받지 않는 `render` |
| ------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Alert.stories.tsx`    | 11    | 10                        |
| `apps/docs/src/stories/components/Progress.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Spinner.stories.tsx`  | 8     | 6                         |
| `apps/docs/src/stories/components/Skeleton.stories.tsx` | 6     | 5                         |
| 합계                                                    | 31    | 26                        |

예상 작업량: 중간.

## 주의할 스토리

- Alert `Dismissible`·`LiveRegion`: 상태를 쓴다. 특히 `LiveRegion`은 알림이 나타나는 때를 정하는 코드를 확인한다.
- Skeleton·Progress·Spinner는 움직인다. 픽셀을 비교할 때 애니메이션을 멈춘다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
