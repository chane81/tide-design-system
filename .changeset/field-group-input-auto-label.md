---
"@tide-design/components": minor
---

`Field` 안의 입력이 스스로 「group 입력」임을 알리면(곧 나올 `DatePicker` 등) `group`을 주지 않아도 label이 `aria-labelledby`로 연결됩니다. 이때 label은 `<label for>` 대신 `id`만 가진 요소가 됩니다. 서버 HTML은 `<label for>`로 그리고 hydration 직후 화면을 칠하기 전에 바뀝니다. `Input`·`Textarea`·`Select`·`Combobox`·`NumberFormatInput`과 `<Field group>`(`CheckboxGroup`·`RadioGroup`)의 동작은 그대로입니다.
