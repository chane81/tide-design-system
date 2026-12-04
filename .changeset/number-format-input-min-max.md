---
"@tide-design/components": minor
---

`NumberFormatInput`(숫자 모드)에 `min`·`max`를 더합니다. `max`를 넘는 양수와 `min`보다 작은 음수는 치는 중에 바로 그 값으로 맞추고, `min`보다 작은 양수와 `max`보다 큰 음수는 칸을 벗어날 때 맞춥니다. 맞춘 값도 `onValueChange`로 알립니다.

- `allowNegative`가 아니면 `min`을 음수로 주어도 음수를 받지 않습니다.
- 바깥에서 준 `value`는 범위 밖이어도 맞추지 않고 그대로 보입니다.
- 이전에는 `min`·`max`가 `<input type="text">` 속성으로 넘어가 아무 일도 하지 않았습니다. 이제 `<input>`에 붙지 않습니다. 패턴 모드(`mask`)는 `min`·`max`를 받지 않습니다.
