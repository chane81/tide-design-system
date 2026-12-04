---
"@tide-design/docs": patch
---

`DatePicker` 「고를 수 있는 날 막기」 절에 `isDateUnavailable="weekend"`, 함수의 두 번째 인자(`isWeekend`·`dayOfWeek`) 표, `new Date(date)`가 하루 밀릴 수 있다는 주의, 막힌 날을 쳤을 때의 오류 표시를 더했습니다. 「선택 제한」 예시는 `"weekend"`를 쓰고, 주말과 공휴일을 함께 막는 예시를 더했습니다. 「사용 시점」에서 기능 설명이던 줄을 뺐습니다.
