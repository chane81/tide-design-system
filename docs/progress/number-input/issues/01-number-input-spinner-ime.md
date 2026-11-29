# 01. 숫자 Input: spinner 숨김·한글 입력 차단

Status: wontfix
Type: task

## 문제

`<Input type="number">`에 두 가지 문제가 있다.

1. 포커스·hover 때 오른쪽에 브라우저 기본 spinner(▲▼)가 나온다. Tide 모양과 맞지 않는다.
2. 한글 IME로 입력하면 조합 중 글자(`6ㄹ`)가 칸에 보인다. 숫자 칸에 한글이 들어가면 안 된다.

## 범위

- `type="number"`일 때 spinner를 숨긴다(Chromium·WebKit `::-webkit-inner/outer-spin-button`, Firefox `appearance: textfield`). 화살표 키·`step`·`min`/`max`·`valueAsNumber` 같은 네이티브 동작은 그대로 둔다.
- `type="number"`일 때 IME 조합(한글 등)으로 글자가 들어가지 않게 한다. `type="text"`로 바꾸지 않는다(네이티브 숫자 검증·모바일 키패드 유지).
- 다른 `type`의 동작은 바꾸지 않는다.

## 완료 조건

- spinner가 Chromium·Firefox·WebKit에서 보이지 않는다.
- 한글 IME로 입력해도 칸에 한글이 남지 않고, 앞서 입력한 숫자는 지워지지 않는다.
- 사용자가 넘긴 `onCompositionStart` 등 이벤트 처리기가 계속 불린다.
- 테스트와 docs Input 스토리(숫자 예시) 갱신, changeset 추가.

## Comments

- 2026-11-29 구현 (에이전트)
  - spinner: `type="number"`일 때만 `Input/constants/numberInputClass.ts`를 붙인다. `[appearance:textfield]`(Firefox) + `[&::-webkit-inner/outer-spin-button]:appearance-none`(Chromium·WebKit). Tailwind 4.3 arbitrary property·variant 문법.
  - IME: `Input/hooks/useNumberCompositionGuard.ts`. `compositionstart`에서 값을 기억하고, 조합 중 `input`(`isComposing` true)이 오면 그 값으로 되돌린 뒤 사용자 `onCompositionStart`·`onInput`을 부른다. `onInput`이 `onChange`보다 먼저 불려 제어 입력의 `onChange`도 되돌린 값을 읽는다. 확정 입력(`isComposing` false)은 건드리지 않고 브라우저 숫자 검증에 맡긴다.
  - 버린 방법: `compositionstart`·조합 중 `beforeinput`의 `preventDefault()`는 Chromium에서 효과가 없었다(`insertCompositionText`는 cancelable false). `compositionend`까지 플래그로 막으면, 값을 되돌릴 때 Chromium이 조합을 끊으며 `compositionend`를 보내지 않아 뒤 숫자 입력까지 막혔다.
  - 확인(Chromium, CDP `Input.imeSetComposition`/`insertText`): 조합 중 칸이 `6`으로 남고 `badInput` false, 한글 확정은 Chromium이 버려 `6` 유지, 이어서 `7` 입력 시 `67`. 제어 입력은 고치기 전 조합 중 `onChange`가 `""`를 받아 숫자가 지워졌고, 고친 뒤에는 `""`를 받지 않는다. 전각 숫자 `１２` 확정은 `12`로 들어간다. 테스트로 고정했다.
  - 확인(Storybook 숫자 스토리, Playwright Chromium·Firefox·WebKit): hover·포커스 때 spinner가 보이지 않고 화살표 키로 2→3. 같은 엔진의 맨 `<input type="number">`에는 spinner가 보였다.
  - 확인 못 함: 실제 OS IME(macOS 한글 입력기 등)로 입력한 경우, Firefox·WebKit의 IME 조합 동작(CDP가 없어 재현 못 함), 실제 Safari·모바일.
- 2026-11-30 NumberFormatInput(티켓 04)이 숫자 입력을 맡기로 해 Input의 type=number 처리는 하지 않는다(2026-11-30). 위 구현 기록은 참고로 남기고, IME 조합 되돌림 로직은 NumberFormatInput으로 옮긴다.
