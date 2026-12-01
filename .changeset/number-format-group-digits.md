---
"@tide-design/components": minor
---

**깨지는 변경:** `NumberFormatInput`과 `formatNumber`의 `groupStyle`이 묶을 자릿수를 숫자로 받고, **주지 않으면 묶지 않습니다.** 이전 기본값은 천 단위였습니다. `3`은 `1,234,567`, `4`는 `123,4567`이고 다른 양의 정수도 됩니다. 정수 부분만 오른쪽부터 같은 자릿수로 묶습니다.

**`groupStyle` 없이 천 단위 쉼표를 쓰던 곳은 타입 오류 없이 쉼표만 사라집니다.** 앱에서 `NumberFormatInput`과 `formatNumber`를 쓰는 곳을 직접 찾아 바꿔야 합니다. 패턴 모드(`mask`)는 바꿀 것이 없습니다.

| 이전                                                               | 바꿀 코드                                | 타입 오류 |
| ------------------------------------------------------------------ | ---------------------------------------- | --------- |
| `<NumberFormatInput />`에서 천 단위 쉼표를 씀                      | `<NumberFormatInput groupStyle={3} />`   | **없음**  |
| `formatNumber(value)`에서 천 단위 쉼표를 씀                        | `formatNumber(value, { groupStyle: 3 })` | **없음**  |
| `locale`이나 `groupSeparator`만 주고 묶음(입력 칸, `formatNumber`) | `groupStyle`도 함께 줌(천 단위는 `3`)    | **없음**  |
| `"thousand"`                                                       | `3`                                      | 있음      |
| `"wan"`                                                            | `4`                                      | 있음      |
| `"none"`                                                           | `groupStyle`을 지움                      | 있음      |
| `NumberGroupStyle` 타입                                            | `number`(타입을 제거했습니다)            | 있음      |

- `0`, 음수, 소수, `NaN`, `Infinity`는 묶지 않습니다.
- `locale`의 소수점은 `groupStyle`이 없어도 씁니다.
- 묶지 않을 때도 묶음 구분자와 같은 글자는 소수점으로 받지 않습니다. 예를 들어 `de-DE` 칸에서는 `.`을 무시합니다.
