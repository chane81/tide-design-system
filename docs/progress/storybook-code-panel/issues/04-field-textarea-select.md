# 04. 예시 코드·Controls 점검: Field·여러 줄 입력·Select

Status: ready-for-agent
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-04.md`다.

| 파일                                                    | story | args를 받지 않는 `render` |
| ------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Field.stories.tsx`    | 13    | 4                         |
| `apps/docs/src/stories/components/Textarea.stories.tsx` | 7     | 2                         |
| `apps/docs/src/stories/components/Select.stories.tsx`   | 7     | 6                         |
| 합계                                                    | 27    | 12                        |

예상 작업량: 중간.

## 주의할 스토리

- Field는 Field 자체가 주제이므로 예시 코드에 남긴다. `Validation`은 상태를 쓴다.
- Textarea는 `meta.render`를 쓰는 story가 4개다. `meta.render`를 바꾸면 모두 바뀌므로 함께 비교한다.
- Select `Controlled`·`InForm`: 상태를 쓴다. 시범의 Combobox 같은 이름 예시를 참고한다. play가 있는 story가 4개다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments
