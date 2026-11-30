---
"@tide-design/components": minor
---

숫자 입력 Component `NumberFormatInput`을 추가했습니다. 칠 때 바로 천 단위 구분자를 넣고, `prefix`·`suffix`·소수 자릿수·음수, 만 단위 묶음(`groupStyle="wan"`), locale 구분자를 고를 수 있습니다. `mask`를 주면 전화번호·카드번호 같은 틀에 숫자를 채우고, 배열로 주면 자릿수에 맞는 틀을 고릅니다. 값은 `onValueChange(value, formattedValue, digits)`로 받습니다. 한글 IME 조합 글자는 칸에 남지 않습니다. 같은 옵션으로 글자만 만드는 `formatNumber`도 추가했습니다. 새 의존성 `react-number-format`이 들어갑니다.
