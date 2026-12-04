---
"@tide-design/components": minor
---

날짜 하나를 고르는 `DatePicker`를 더합니다. 연·월·일 칸에 숫자를 치거나 Popover 달력에서 고릅니다. 입력 칸 어디를 누르거나 칸에 포커스가 들어오면 달력이 함께 열리고 포커스는 칸에 남아 바로 칠 수 있습니다. 달력은 칸 입력이 끝나면 친 날짜로 옮겨 갑니다. 달력 제목의 연도·월을 누르면 10년 묶음·12달 화면에서 해·달을 바로 고를 수 있고, 값이 있으면 고른 해·달이 바로 입력 칸에 들어갑니다(일은 유지하고 그 달에 없으면 끝날로 줄입니다). 달력 아이콘은 장식이고, 키보드로는 칸에서 Alt + ↓를 눌러 달력의 날짜 칸으로 들어갑니다. `value`·`defaultValue`·`onValueChange`·`min`·`max`와 폼 제출 값은 모두 ISO 문자열 `"YYYY-MM-DD"`입니다. `format`(기본 `"yyyy-MM-dd"`)은 칸 순서와 구분자만 바꾸고, `locale`(기본 `"ko-KR"`)은 달력과 스크린리더 문구만 바꿉니다. `Field` 안에 넣으면 `group` 없이 label·설명·오류가 연결되고, group 입력의 label을 누르면 첫 칸으로 포커스가 갑니다.

날짜 값 처리를 위해 `@internationalized/date`가 `dependencies`에 더해졌습니다. DatePicker를 쓰는 앱만 번들이 늘어납니다.
