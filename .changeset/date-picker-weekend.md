---
"@tide-design/components": minor
---

`DatePicker` `isDateUnavailable`에 `"weekend"`를 줄 수 있습니다. 주말은 `locale`을 따릅니다(`ko-KR`은 토·일). 함수는 두 번째 인자로 `{ isWeekend, dayOfWeek }`(새 공개 타입 `DateUnavailableInfo`)를 받아 날짜 문자열을 `Date`로 바꾸지 않고 요일을 볼 수 있습니다. `dayOfWeek`는 `locale`과 무관하게 0 일요일 … 6 토요일입니다. 인자 하나만 받는 기존 함수는 그대로 동작합니다.
