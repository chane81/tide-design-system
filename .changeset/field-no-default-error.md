---
"@tide-design/components": minor
---

`Field`에 `noDefaultError`를 더했습니다. 주면 안쪽 입력(`DatePicker`)이 올린 기본 오류 문구를 보이지 않고, 입력의 오류 상태(빨간 테두리, `aria-invalid`)와 앱 `error`는 그대로입니다. react-hook-form·zod처럼 문구를 앱이 모두 맡을 때 씁니다.

`DatePicker`의 `ref.focus()`가 첫 칸으로 포커스를 옮깁니다. 지금까지는 포커스를 받지 않는 루트 group에 불려 아무 일도 없었습니다. react-hook-form이 제출 실패 때 `ref.focus()`로 오류 입력에 포커스를 줄 수 있습니다. `ref`는 이전처럼 루트 `<div>`입니다.
