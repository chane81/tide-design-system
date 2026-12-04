---
"@tide-design/components": minor
---

`Field` 안의 `DatePicker`에 막힌 날(`isDateUnavailable`)이나 `min`·`max` 밖 날짜를 치고 포커스를 옮기면 오류 상태와 함께 기본 오류 문구가 보입니다(「선택한 날짜를 사용할 수 없습니다.」, 「값은 2026-12-01 이후여야 합니다.」). 문구 언어는 `locale`(한국어가 아니면 영어), 날짜는 `format`을 따르고 값을 고치면 사라집니다.

`Field`는 안쪽 입력이 올린 기본 오류 문구를 `error` 자리에 보입니다. `error`를 주면 그 문구가 이기므로, 이유를 직접 적던 앱은 그대로입니다. 지금까지 `error` 없이 빨간 테두리만 보이던 화면에는 문구가 새로 생깁니다. Field 밖에 둔 `DatePicker`는 이전처럼 오류 상태만 보입니다.
