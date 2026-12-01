# 21. groupStyle을 묶을 자릿수로 바꾸고 기본은 묶지 않기

Status: resolved
Type: task
Blocked by: 20

## 문제

`groupStyle`은 `thousand`·`wan`·`none`만 받고, 주지 않으면 천 단위로 묶는다. 2026-12-01 사용자가 숫자 자릿수를 받고, 기본은 쉼표가 없게 바꿔 달라고 했다.

## 범위

- [ADR 0044](../../../decisions/0044-number-format-group-digits.md)의 규칙대로 `NumberFormatInput`과 `formatNumber`를 바꾼다. 공개 타입 `NumberGroupStyle`은 제거한다.
- `decimalPlaces` 기본값과 패턴 모드는 바꾸지 않는다.
- 테스트, 문서 앱, smoke 템플릿, GLOSSARY를 고친다.
- components minor(깨지는 변경)와 docs patch changeset을 추가한다.

## 완료 조건

- 기본값과 `0`은 치는 값, 처음 값, 바깥에서 바꾼 값 모두 묶지 않는다.
- 입력 칸의 처음 글자와 `formatNumber`의 결과가 같다(ADR 0043에 적은 예외 제외).
- 커서·구분자 회귀 테스트는 묶는 칸에서 계속 돈다.
- 묶지 않는 칸에 `1,234,567`을 붙여넣어도 값이 `1234567`이다.

## Comments

- 2026-12-01 구현(에이전트)
  - **이전 구현과 비교:** 임시 테스트(지웠다)로 `3`·`4`·미지정·`0`을 이전의 `thousand`·`wan`·`none`과 맞춰 보았다. prefix·suffix 안의 숫자와 점, 숫자가 아닌 문자열까지 159,600번 비교했고 `formatNumber`와 입력 칸의 처음 글자가 모두 같았다.
    - 처음에는 입력 칸에서 6,840번 달랐다. Maskito의 기본 묶음은 끝에 이어진 숫자만 쓰는데 새 함수는 다른 글자도 남겼기 때문이다. prefix의 점과 소수점이 얽힌 경우라, 입력 칸도 끝에 이어진 숫자만 묶게 해 맞췄다.
  - **구현 전 붙여넣기 확인(Chromium, 실제 클립보드):** 옵션 13개 × 글자 9개에서 이전 `none`과 `thousand`의 콜백 값이 모두 같았다.
    - 기본값, 정수, 소수 2자리, fixed, `원`, `₩`, `US$`·` USD`에서 `1,234,567`은 모두 `1234567`이다.
    - `de-DE`에서 `1.234`는 `1234`, `1.234.567,89`는 `1234567.89`다. `1,234,567`은 쉼표가 소수점이라 `1,234`(값 `1.234`)가 된다. 묶을 때도 같다.
    - suffix에 공백이 있는 칸(` USD`, ` €`)에 `1 234 567`을 붙이면 `1`만 남는다. 묶을 때도 같은 기존 동작이라 바꾸지 않았다.
  - **`de-DE`에서 치기:** `1.5`는 `15`, `1,5`는 `1,5`(값 `1.5`)다. 이전의 `none`·`thousand`와 같다.
  - **테스트:** 천 단위 묶음을 보던 테스트에는 `groupStyle={3}`을 줬다. 회귀 테스트의 공통 도우미 `Echo`·`ResetParent`도 숫자 모드에서 `groupStyle={3}`을 쓴다. 입력 칸과 `formatNumber` 비교는 옵션 200개에서 440개로 늘었다.
  - **다른 브라우저(임시 설정):** 이름에 `groupStyle`이나 `readOnly`가 든 테스트를 골라 돌렸다.
    - Firefox는 35개가 통과했다.
    - WebKit은 이름에 `groupStyle`이 든 33개가 통과했고, #126의 `readOnly` 테스트는 페이지 연결이 끊겼다. 네이티브 `<input readOnly>`에서 숫자와 Backspace를 눌러도 끊기므로 Component 문제가 아니다. 정확한 원인은 확인하지 못했다. 읽기 전용 칸에 붙여넣기만 하면 네이티브 input과 Component 모두 통과한다. CI는 Chromium만 쓴다.
  - **크기(esbuild 0.28.2, min+gzip, React 제외, 배포용 `dist`의 진입점에서 하나만 가져옴):** `NumberFormatInput`은 21,633B → 21,602B, `formatNumber`는 1,549B → 1,764B다. ADR 0043에는 측정 스크립트가 없어 같은 방법인지 알 수 없다. 절댓값은 ADR 0043과 비교하지 않고 전후 차이만 본다.
  - **확인하지 못한 것:** 실제 휴대폰과 화면 키보드, 실제 입력기, 스크린리더
