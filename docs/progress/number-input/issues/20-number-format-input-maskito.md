# 20. NumberFormatInput의 입력 처리를 Maskito로 바꾸기

Status: resolved
Type: task
Blocked by: 19

## 문제

react-number-format 5.4.5는 커서를 맞춘 뒤 `setTimeout`으로 한 번 더 맞춘다. 화면이 바쁠 때 이 타이머가 늦게 실행되면 값이 조용히 틀린다(`3.14159` → `314,159.00`, `1 2 ← 9` → `129`). #899·#797·#900과 점 중복, 숫자 조합 입력에서도 값이 틀렸다. [리서치](../../../research/number-input-alternatives.md)와 시제품 비교 뒤 Maskito로 바꾸기로 했다.

## 범위

2026-11-30 사용자 결정. 실제 휴대폰 확인은 하지 않는다(「이정도 테스트면 됬어」).

- 공개 API(props, `NumberFormatInputProps`, `onValueChange({ value, formattedValue, digits })`, `formatNumber`, 진입점 이름)는 그대로 둔다.
- 입력 동작은 Maskito를 따른다. 숫자 뒤의 `-` 무시, fixed 소수 덮어쓰기, 쉼표 뒤 Backspace 때 커서만 이동, `-`만 남긴 채 blur해도 유지, `.5`를 치면 `0.`이 되는 동작이 해당한다.
- 점 중복 규칙은 이전에 승인한 표를 따른다([ADR 0043](../../../decisions/0043-number-format-input-maskito.md)).
- `-`만 입력한 상태의 `value`는 늘 `null`이다. blur 때 화면보다 콜백을 먼저 부르지 않는다.
- 붙여넣은 `5.6`의 점을 버리는 동작은 바꾸지 않고 원인만 조사한다.

## 완료 조건

- 회귀 테스트: 늦은 타이머, `12|.34`에 `5.9`, `1 2 ← 9`, 점 중복 규칙, 취소할 수 없는 점·삭제, #899, #797, #900, 조합 입력, 제어·비제어, 부모가 늦게 돌려주는 값, `-`만 입력한 값
- `formatNumber`와 입력 칸의 처음 글자 비교
- CI 범위 검증, smoke-next `next build`

## Comments

- 2026-11-30 구현(에이전트)
  - **구조:** `NumberFormatInput.tsx`가 `hooks/useNumberText.ts`(화면 글자·바깥 값·조합 중 글자·콜백)와 Maskito를 Tide `Input`에 연결한다.
    - `libs/numericFormatter.ts`·`libs/maskFormatter.ts`가 모드별 Maskito 설정과 변환을 만든다.
    - `libs/inputGuard.ts`·`libs/fieldEdit.ts`가 취소할 수 없는 입력과 조합 입력을 다시 처리한다.
    - `MaskModeInput`·`NumericModeInput`·`useNumberCompositionGuard`는 지웠다.
  - **의존성:** `@maskito/core`·`@maskito/kit`·`@maskito/react`를 catalog에 5.6.1로 고정했다. react-number-format은 `formatNumber`가 `numericFormatter`를 쓰므로 남겼다. lockfile 밖에서 바뀐 것은 catalog, components `package.json`, components `vitest.config.ts`·문서 앱 `.storybook/main.ts`의 사전 번들 목록이다.
  - **`formatNumber`:** 지금 구현(min+gzip 1.5KB)을 유지했다. Maskito로 바꾸면 7.6KB다.
    - 입력 칸 처음 글자와의 비교: 숫자 모드 옵션 200개 × 값 14개, 패턴 틀 4개 × 값 8개가 같다(`libs/numericFormatter.test.ts`).
    - 알려진 차이 두 가지는 테스트로 고정했다. prefix가 소수점으로 끝날 때(U+200B), prefix 안의 `.`과 소수점 `,`를 함께 쓸 때다.
  - **바뀐 테스트:**
    - 「구분자 바로 뒤 Backspace」는 커서만 옮긴 뒤 다음 Backspace로 지우는 것으로 바꿨다.
    - 「fixedDecimalPlaces」는 blur가 아니라 치는 중에 채우고 덮어쓰는 것으로 바꿨다.
    - 나머지 기존 테스트는 그대로 통과했다.
  - **회귀 테스트:** `NumberFormatInput.regression.test.tsx`. 키 이름 없는 keydown, 취소할 수 없는 `beforeinput`, 타이머 붙잡기는 테스트 안에서 흉내 냈다. 조합은 CDP다. 브라우저가 입력 직후 커서를 옮기는 경우는 넣지 않았다(사용자 결정).
  - **시제품 시험을 PR Component로 다시 돌린 결과(Playwright 1.65.0, 시험 스크립트는 PR에 넣지 않음):**
    - 규칙 시험은 다섯 환경 모두 시제품과 같다. 값 틀림은 Chromium 3/191, Firefox 3/159, WebKit 3/157, Chromium 모바일 흉내 3/188, WebKit 모바일 흉내 3/157이다. 틀린 3개는 시험 스크립트에 남아 있는 입력 직후 커서 이동 흉내다. 콜백 내용·커서·콜백 횟수 문제는 0건이다.
    - 타이머 순서 시험은 데스크톱 0/57·0/45, 모바일 흉내 0/10·0/6이다. 예약된 타이머·rAF는 0개다.
    - Field·ref·disabled·readOnly·폼 reset은 세 브라우저와 제어·비제어에서 시제품과 같다. development StrictMode는 6/6, 콘솔 오류가 없다. 서버 렌더의 처음 값도 같다.
    - 지연 시험에서 천천히 실행한 결과와 다른 시도는 Chromium 0/970, Firefox 0/360, WebKit 0/360이다. 타이머·rAF·microtask 지연(키 간격 15ms 포함)과 느린 콜백을 시험했고, CPU 20배와 느린 렌더는 Chromium에서만 했다. 콜백 내용 문제도 없다. 예약한 타이머·rAF가 없으므로 타이머·rAF 지연의 0은 이 지연이 닿지 않았다는 뜻이다.
  - **크기(min+gzip, React 제외, Tide `Input` 포함):** `NumberFormatInput`은 main 18.8KB → 24.3KB(약 5.5KB 증가)다. react-aria `mergeRefs`가 시제품보다 약 0.2KB를 더한다. `formatNumber`만 쓰면 1.5KB → 1.6KB이고, 코드는 그대로라 측정 오차로 본다.
  - **붙여넣은 점(조사만, 바꾸지 않음):**
    - 원인은 `@maskito/kit` 5.6.1의 `createRepeatedDecimalSeparatorPreprocessor`다. 값에 이미 소수점이 있으면 넣는 글자의 소수점을 모두 지운다. 선택 범위나 커서 바로 뒤에 기존 점이 있으면 지우지 않는다. 그래서 `1|2.34`에 `5.6`을 붙이면 `56`만 들어가 `1,562.34`가 된다. 이전 구현은 첫 점만 남기고 자릿수를 잘라 `15.62`였다.
    - Tide의 점 규칙 preprocessor는 한 글자 입력만 다룬다.
    - 고칠 방법: (가) 점이 든 붙여넣기는 통째로 받지 않는다. (나) 전체를 선택했거나 값이 비었을 때만 받고 나머지는 받지 않는다. (다) 붙여넣은 글자를 숫자 하나로 읽어 선택 범위를 바꾼다.
    - 위험: 셋 다 Maskito가 하는 일을 앞 단계에서 바꾸므로 Maskito 버전에 따라 달라질 수 있다. (가)·(나)는 사용자가 붙여넣은 값이 들어가지 않아 헷갈릴 수 있다. (다)는 자릿수가 크게 바뀔 수 있다.
    - **결정(2026-11-30):** 지금 동작을 유지한다. 칸에 이미 소수점이 있으면 붙여넣은 점을 버리고 숫자만 넣는다(`1|2.34`에 `5.6` → `1,562.34`). 위 방법은 적용하지 않는다.
  - **확인하지 못한 것:** 실제 휴대폰과 화면 키보드, 실제 입력기(한글·일본어·중국어), Firefox·WebKit의 실제 조합, 실제 자동 완성과 Firefox·WebKit의 실제 클립보드, 스크린리더
- 2026-11-30 부모가 나중에 바꾼 값이 화면에 반영되지 않던 문제 수정(에이전트, 머지 전 확인에서 발견)
  - **증상:** 받은 값을 바로 저장하는 부모에서 `5`를 지우고 `7`을 친 뒤 `null`로 초기화하면 `7`이 남았다. `123`을 친 뒤 `12`로 바꿔도 `123`이 남았다. 이전 구현은 둘 다 반영한다. 기존 테스트는 보낸 적 없는 값으로만 바꿔서 찾지 못했다.
  - **원인:** 콜백에 보낸 값의 목록에서 부모가 이미 돌려준 값을 빼지 않았다. 그래서 나중에 같은 값으로 바꿔도 늦게 돌아온 값으로 보았다.
  - **수정(`hooks/useNumberText.ts`):** `value`와 `digits`를 변경 하나로 묶어 기억한다. 부모가 값을 돌려주면 그 변경과 먼저 보낸 변경을 뺀다. 같은 값이 여럿이면 먼저 보낸 것으로 본다. 값만으로 구분할 수 없는 경우는 [ADR 0043](../../../decisions/0043-number-format-input-maskito.md)에 적었다.
  - **회귀 테스트:** 17개를 추가했다. 수정 전 코드에서는 위 두 건을 포함해 10개가 실패하고 7개가 통과했다(chromium·forced-colors 모두). 수정 후에는 모두 통과한다. 늦게 돌려주는 값의 기존 테스트를 포함한 「제어·비제어」 19개는 임시 설정으로 Firefox·WebKit에서도 통과했다.
  - **이전 구현과 비교:** 부모의 동작(즉시·지연·묶음·거부·제한·패턴)을 바꾼 35개 경우를 Chromium에서 비교했다(비교 코드는 PR에 넣지 않음).
    - 늦게 돌려준 값 사이에 치는 4개는 이전 구현만 틀린다(`123` → `13`, `13` → `132`, `56` → `6`, 패턴 `012` → `02`).
    - 값만으로 구분할 수 없는 7개는 이전 구현과 달리 바깥 값을 반영하지 않는다(ADR 0043의 경우).
    - 나머지 24개는 두 구현 모두 기대한 화면과 같다.
  - **지연 시험:** 수정한 코드로 다시 빌드해 실행했다. 다른 시도는 Chromium 0/970, Firefox 0/360, WebKit 0/360이고 콜백 내용 문제와 예약한 타이머·rAF는 없다. 규칙·타이머 순서·Field와 폼·StrictMode·서버 렌더 시험과 크기 측정은 다시 하지 않았다.
