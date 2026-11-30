# 10. 예시 코드·Controls 점검: 떠 있는 레이어와 Toast

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-10.md`다.

| 파일                                                   | story | args를 받지 않는 `render` |
| ------------------------------------------------------ | ----- | ------------------------- |
| `apps/docs/src/stories/components/Dialog.stories.tsx`  | 8     | 7                         |
| `apps/docs/src/stories/components/Popover.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Tooltip.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Toast.stories.tsx`   | 6     | 6                         |
| 합계                                                   | 26    | 23                        |

예상 작업량: 큼.

## 주의할 스토리

- Dialog `Controlled`, Popover `WithForm`: 상태를 쓴다.
- Toast 6개는 모두 파일 안의 `Demo`를 거친다. 자동 코드에는 `ToastQueue`·`ToastRegion`·`queue.add` 사용법이 나오지 않는다. 기준 4번으로 할지 예시마다 판단한다. 큐는 story마다 따로 만든다.
- story 26개 모두 play가 있고, 열린 요소는 story 루트 밖에 그려진다. 화면은 play가 끝난 뒤 전체 페이지로 비교한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
