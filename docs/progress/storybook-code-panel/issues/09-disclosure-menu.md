# 09. 예시 코드·Controls 점검: 펼침·탭·메뉴

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-09.md`다.

| 파일                                                     | story | args를 받지 않는 `render` |
| -------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Accordion.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Tabs.stories.tsx`      | 9     | 8                         |
| `apps/docs/src/stories/components/Menu.stories.tsx`      | 6     | 5                         |
| 합계                                                     | 21    | 18                        |

예상 작업량: 중간.

## 주의할 스토리

- Accordion `Controlled`, Tabs `Controlled`, Menu `Actions`: 상태를 쓴다.
- story 21개 모두 play가 있다. 구조를 바꿔도 play를 유지하고, 열린 상태의 a11y 검사가 그대로 도는지 확인한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
