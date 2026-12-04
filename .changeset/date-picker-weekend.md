---
"@tide-design/components": minor
---

**깨지는 변경:** `DatePicker`의 `isDateUnavailable` 함수가 날짜 문자열 대신 `{ date, isWeekend, dayOfWeek }` 객체 하나(새 공개 타입 `DateUnavailableInfo`)를 받습니다. `date`는 이전과 같은 ISO `"YYYY-MM-DD"`, `isWeekend`는 `locale` 기준 주말 여부, `dayOfWeek`는 `locale`과 무관하게 0 일요일 … 6 토요일입니다. 날짜 문자열을 `Date`로 바꾸지 않고 요일을 볼 수 있습니다. 이전 형태는 지원하지 않습니다.

```tsx
// 이전
<DatePicker isDateUnavailable={(date) => holidays.has(date)} />

// 이후
<DatePicker isDateUnavailable={({ date }) => holidays.has(date)} />
```

`isDateUnavailable`에 `"weekend"`를 주면 함수 없이 `locale`의 주말(`ko-KR`은 토·일)을 막습니다.

인자 타입을 `string`으로 적었거나 문자열 메서드·비교에 쓰던 함수는 타입 오류가 납니다. 타입 검사를 하지 않는 JavaScript에서는 오류 없이 모든 날이 열릴 수 있으니 `isDateUnavailable`을 쓰는 곳을 모두 바꾸세요.
