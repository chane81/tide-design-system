# 06. 예시 코드·Controls 점검: Badge·Tag·Avatar

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-06.md`다.

| 파일                                                  | story | args를 받지 않는 `render` |
| ----------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Badge.stories.tsx`  | 16    | 15                        |
| `apps/docs/src/stories/components/Tag.stories.tsx`    | 7     | 5                         |
| `apps/docs/src/stories/components/Avatar.stories.tsx` | 7     | 6                         |
| 합계                                                  | 30    | 26                        |

예상 작업량: 중간.

## 주의할 스토리

- Tag `Basic`·`Colors`·`Disabled`·`DoUserValues`: 파일 안의 함수 Component에서 상태를 쓴다. 자동 코드에 그 함수 이름만 남지 않게 한다. story 7개 모두 play가 있다.
- Badge는 비교 예시가 많다. 색·크기 조합을 줄이지 않는다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
