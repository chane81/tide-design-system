---
"@tide-design/components": minor
---

**깨지는 변경:** `NumberFormatInput`의 `onValueChange`가 인자 세 개 대신 `{ value, formattedValue, digits }` 객체 하나를 받습니다. 필요한 값만 꺼내 쓸 수 있습니다. 값의 뜻과 부르는 시점은 그대로이고, 이전 형태는 지원하지 않습니다.

```tsx
// 이전
<NumberFormatInput onValueChange={(value) => setAmount(value)} />
<NumberFormatInput onValueChange={(_value, _formattedValue, digits) => setPhone(digits)} />

// 이후
<NumberFormatInput onValueChange={({ value }) => setAmount(value)} />
<NumberFormatInput onValueChange={({ digits }) => setPhone(digits)} />
```

인자를 두 개 이상 적은 처리기와 `number | null` 상태의 `onValueChange={setAmount}`는 타입 오류가 납니다. **인자를 하나만 적은 처리기는 타입 오류 없이 객체를 받을 수 있습니다.** `console.log(value)`, `String(value)`(`"[object Object]"`가 됨), `Number(value)`(`NaN`이 됨), `value === null`(항상 `false`), `if (value)`(항상 참)가 그렇습니다. `(...args) => …`도 오류가 나지 않습니다. 타입 검사를 통과해도 `onValueChange`를 쓰는 곳을 모두 확인하세요.
