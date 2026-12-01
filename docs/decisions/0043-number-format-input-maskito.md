# NumberFormatInput의 입력 처리를 Maskito로 바꾼다

> **ADR 0044로 일부 대체됨(2026-12-01)**: [`groupStyle`은 묶을 자릿수를 숫자로 받고, 기본은 묶지 않는다](0044-number-format-group-digits.md). `formatNumber`는 소수 자릿수와 부호만 react-number-format에 맡기고 묶기는 Tide가 한다. 천 단위 쉼표가 있는 아래 예시는 `groupStyle`이 `3`일 때의 결과이고, 처음 글자를 비교하는 옵션은 440개로 늘었다.

근거 원칙: ① 접근성이 미려함보다 우선한다, ③ 단순함이 유연함보다 우선한다

[ADR 0042](0042-number-format-input-react-number-format.md)의 「입력 처리에 react-number-format을 쓴다」를 대체한다(2026-11-30 사용자 결정, [티켓 20](../progress/number-input/issues/20-number-format-input-maskito.md)). 공개 Component 하나, 공개 prop 이름, 콜백 형태, `formatNumber`는 ADR 0042 그대로다.

react-number-format 5.4.5는 커서를 맞춘 뒤 `setTimeout`으로 한 번 더 맞춘다. 화면이 바쁠 때 이 타이머가 늦게 실행되면 다음 글자가 엉뚱한 자리에 들어가 값이 틀린다(`3.14159` → `314,159.00`, `1 2 ← 9` → `129`). 대체 라이브러리를 조사하고([리서치](../research/number-input-alternatives.md)) Maskito 시제품을 지금 구현과 같은 조건에서 비교한 뒤 교체하기로 했다.

## 결정

- **입력 처리는 Maskito(`@maskito/core`·`@maskito/kit`·`@maskito/react`)로 한다.** 숫자 모드는 `maskitoNumber`, 패턴 모드는 Tide의 틀 함수(`applyMask`)로 만든 마스크를 쓴다. Maskito는 `beforeinput`에서 다음 값과 커서를 계산하고 `input`에서 바로 쓴다. 타이머를 쓰지 않는다.
- **버전은 5.6.1로 고정한다(범위 없이).** Tide는 Maskito의 공개 API만으로 해결되지 않는 경우를 내부 동작에 기대 처리한다(아래). 플러그인이 등록 순서대로 이벤트를 받는 것, 직접 보낸 `beforeinput`을 처리하는 것, 계산한 값을 `input`에서 쓰는 것이다. 이 동작은 공식 API로 보장되지 않아, 버전을 올릴 때마다 회귀 테스트를 돌리고 판단한다. 5.6.1은 2026-10-28 배포라 `minimumReleaseAge`(1440분)를 만족한다.
- **점은 하나만 받는다(사용자 승인).** Maskito preprocessor로 처리한다.
  - 점이 없으면 넣는다. `decimalPlaces={0}`이면 받지 않는다.
  - 커서가 기존 점 바로 앞이면 값은 그대로 두고 커서만 점 뒤로 옮긴다. 다른 위치면 값과 커서를 그대로 둔다.
  - 선택 범위에 기존 점이 있으면 바꾸고, 없으면 값과 선택을 그대로 둔다. 무시하거나 커서만 옮길 때는 콜백을 부르지 않는다.
  - locale 소수점과 `.` 키에 같은 규칙을 쓴다. 묶음 구분자와 prefix·suffix 안의 점은 소수점으로 보지 않는다.
- **Maskito가 처리하지 못한 입력은 다시 처리한다(`libs/inputGuard.ts`).** 취소할 수 없는 `beforeinput`(일부 Android 키보드), `beforeinput` 없는 입력, 조합 입력이 해당한다.
  - 입력 전 값과 선택으로 되돌린 뒤 같은 변경을 Maskito의 `beforeinput` 처리에 다시 넘긴다.
  - 변경은 `beforeinput`이 있으면 그 의도(Backspace는 앞 글자, Delete는 뒤 글자, 선택이 있으면 그 범위)로, 없으면 바뀐 글자로 정한다.
- **조합 입력:** 조합 중에는 콜백을 보내지 않는다.
  - 한글처럼 받을 글자가 없는 조합은 값과 **선택 위치를 함께** 바로 되돌린다. 이전 `useNumberCompositionGuard`는 값만 되돌려 커서가 끝으로 가고, 조합으로 들어온 숫자가 끝에 붙었다.
  - 숫자 조합은 조합이 끝날 때 한 번 처리한다. 조합 중에 바깥 `value`가 바뀌면 바깥 값을 쓰고 조합한 글자는 버린다.
  - Maskito의 `maskitoStrictCompositionPlugin`은 쓰지 않는다. 조합 중 값을 바꿔 조합이 끊기고 숫자가 두 번 들어갔다(`3.14` → `33.11`, Chromium CDP 흉내).
- **입력 동작은 Maskito를 따른다(사용자 결정).**
  - 숫자 뒤에서 친 `-`는 무시한다(`5-1` → `51`). 부호는 숫자 앞에서 친다.
  - `fixedDecimalPlaces`는 치는 중에 0을 채우고, 채운 소수 자리에 치면 덮어쓴다(`12|.34`에 `5.9` → `125.94`).
  - 구분자 바로 뒤의 Backspace는 숫자를 지우지 않고 커서만 구분자 앞으로 옮긴다.
  - `-`만 남은 칸은 blur 뒤에도 그대로다(콜백 `value`는 `null`). `.5`를 치면 점을 친 순간 `0.`이 된다.
- **제어 입력:** 알린 변경을 `value`·`digits` 한 쌍씩, 부모가 돌려줄 때까지 보낸 순서대로 기억한다. `value` prop이 바뀌었을 때 기억한 변경의 `value`나 `digits`와 같으면 부모가 늦게 돌려준 값으로 보고 친 글자를 지킨다. 그 밖의 값은 바깥에서 바꾼 값으로 보고 다시 포맷하며, 기억한 변경을 모두 지우고 콜백을 부르지 않는다.
  - 부모가 값을 돌려주면 그 변경과 먼저 보낸 변경을 잊는다. 이후 같은 값이 오면 바깥에서 바꾼 값으로 반영한다. 먼저 보낸 변경까지 잊는 것은 부모가 여러 변경을 묶으면 중간 값이 오지 않기 때문이다.
  - `1` → `1.`처럼 저장한 값이 그대로면 prop이 바뀌지 않아 `1.`의 변경이 남는다. 다음 변경이 돌아오거나 기억에 없는 값이 오면 지운다.
  - **값만으로는 구분할 수 없는 경우가 있다.** 아직 돌려받지 않은 값과 같은 값이 오면, 늦게 돌아온 값인지 부모가 새로 바꾼 값인지 알 수 없다. 이때는 친 글자를 지킨다. 새 값으로 보면 늦게 돌아온 값이 치는 중인 글자를 지운다(이전 구현은 `12` 뒤 `1`이 돌아온 순간 `3`을 치면 `13`이 된다). 대신 아래 경우에는 화면이 부모의 값과 달라진다. 부모가 기억에 없는 다른 값으로 바꾸거나, 사용자가 이어서 친 값을 부모가 저장하면 다시 맞는다. 이전 구현은 마지막에 알린 값하고만 비교해서 이 경우를 모두 반영했다.
    - 돌려받지 않은 값이 남아 있는 동안 부모가 그중 하나로 바꾼 경우(`123`을 치고 `1`만 돌려받은 뒤 `12`로 변경)
    - 같은 값을 여러 번 알렸고 부모가 마지막 값만 돌려준 경우. 같은 값이 여럿이면 먼저 보낸 것이 돌아왔다고 본다. 나중 것으로 보면 뒤늦게 오는 중간 값이 친 글자를 지운다. 그래서 `5`를 지우고 다시 `5`를 쳤을 때 입력이 멈춘 뒤 한 번만 저장하는 부모(debounce)라면, 바로 이어진 `null` 초기화가 반영되지 않는다.
    - 부모가 거부하거나 다른 값으로 바꾸어 돌려주지 않은 값으로 나중에 바꾼 경우(거부한 `5`·`51` 뒤에 `5`로 변경, 100으로 제한한 부모가 `1004`·`10045`를 받은 뒤 `1004`로 변경). 묶어서 저장한 뒤 제한한 값이 중간 값과 같아도 마찬가지다(`1000`을 치면 부모는 `100`, 화면은 `1,000`).
- **`formatNumber`는 지금 구현을 유지한다.** react-number-format의 `numericFormatter`를 쓰므로 react-number-format은 의존성에 남는다.
  - 입력 칸 쪽 Maskito로 바꾸면 번들이 약 6KB 커진다(min+gzip 1.5KB → 7.6KB, 시제품에서 잰 값).
  - 처음 글자가 입력 칸과 같은지 옵션 조합 200개 × 값 14개, 패턴 틀 4개로 고정한다(`numericFormatter.test.ts`).
  - 다른 경우가 두 가지 있다(사용자가 우선순위를 낮게 봄). prefix가 소수점으로 끝나면(`Rs.`) 입력 칸이 보이지 않는 글자(U+200B)를 끼운다. prefix 안의 `.`과 소수점 `,`를 함께 쓰면 입력 칸의 prefix가 깨진다(`Rs0.`).

## 근거

[리서치](../research/number-input-alternatives.md)와 시제품 비교(Playwright 1.65.0, React 19.3.1 production 빌드)다. 지금 구현은 수정하지 않은 react-number-format 5.4.5를 썼다.

- **규칙 시험(값이 틀린 조건/판정한 조건):**
  - Chromium: 지금 56/194, 시제품 3/191. Firefox: 47/162 대 3/159. WebKit: 45/160 대 3/157. 모바일 흉내 두 환경도 같은 경향이다.
  - 시제품이 틀린 3개는 모두 아래 「모바일 Chrome 관련 한계」 흉내다.
  - 모든 콜백의 세 값, 커서, 콜백 횟수에서 시제품은 문제가 없었다.
- **타이머 순서 시험:** 지금 구현은 데스크톱에서 12~14/57(한꺼번에), 16~18/45(하나씩 늦게)가 틀렸다. 시제품은 0이고 타이머·rAF를 예약하지 않는다.
- **지연 시험:** 지금 구현은 Chromium에서 타이머 +20ms·키 간격 15ms 37/100, CPU 20배 12/300, 느린 렌더 10/35가 달랐다. 시제품은 모든 조건에서 0이다.
- **조합(Chromium CDP):** 지금 구현은 판정한 31개 중 11개가 틀렸고 시제품은 0개다.
- **연결:** Field의 label·설명·오류, ref, disabled·readOnly, 폼 reset(두 구현 모두 처음 값으로 돌아가지 않음), 서버 렌더의 처음 값이 지금과 같다.
- PR의 실제 Component로 같은 시험을 한 번 더 돌린 결과는 [티켓 20](../progress/number-input/issues/20-number-format-input-maskito.md)에 있다.

## 고려한 대안

- **react-number-format 유지:** 늦은 타이머, #899, #797, #900과 점 중복이 남는다. 타이머 취소 패치는 원본보다 나빠지는 순서가 있어 쓰지 않기로 했다.
- **다른 라이브러리(rifm, IMask, react-currency-input-field, Maska 등):** 소수점 보호, 소수 편집, 만 단위, 패턴 중 하나 이상이 안 되거나 값이 틀렸다(리서치 3·5절).
- **Tide가 직접 처리:** 시제품이 없어 비교하지 못했다.

## 남은 위험

- **실제 휴대폰은 확인하지 않았다(사용자 결정).** 키보드 흉내(keyCode 229, 취소할 수 없는 `beforeinput`, CDP 조합)와 모바일 화면 흉내로만 확인했다. 사용자 신고가 오면 실제 기기에서 재현해 대응한다.
- **Maskito 내부 동작에 기댄다.** 위 「버전은 5.6.1로 고정한다」의 세 가지다. 버전을 올릴 때 회귀 테스트(`NumberFormatInput.regression.test.tsx`)가 깨지는지 본다.
- **모바일 Chrome 관련 한계(실제 기기 미확인):** 사용자가 커서를 옮기지 않았는데 브라우저가 입력 직후 커서를 옮기면 바로잡지 않는다. react-number-format은 이 경우를 늦은 타이머로 보정한다고 주석에 적었지만, 기기·버전·재현 방법은 없다. 새 구현은 타이머 보정을 더하지 않는다.
- **붙여넣은 글자의 점:** 기존 점이 있는 칸에 `5.6`처럼 점이 든 글자를 붙여넣으면 Maskito가 붙여넣은 점을 버린다(`1|2.34`에 붙이면 `1,562.34`. 이전 구현은 `15.62`). 칸에 이미 소수점이 있으므로 이 동작을 유지하기로 했다(티켓 20).
- **suffix와 겹치는 글자:** Maskito의 숫자 mask는 글자를 앞에서부터 하나씩 확인한다. 숫자 사이의 글자가 suffix에도 있으면 suffix의 시작으로 받고 뒤 숫자를 버린다(` USD` 칸에 `1 234` → `1`, [티켓 22](../progress/number-input/issues/22-number-format-suffix-characters.md)).
  - 그래서 Maskito preprocessor를 모두 거친 뒤, suffix를 뺀 mask가 받지 않는 글자를 전체 mask도 버리는 글자(`\0`)로 바꾼다(`protectDigits`). 숫자 뒤에 온 전체 suffix는 그대로 둔다. `fixedDecimalPlaces`는 넣는 글자 수만큼 덮어쓰므로 글자를 지우지 않고 길이를 유지한다.
  - Maskito의 preprocessor 순서와 mask 정규식에 기댄다. 버전을 올릴 때 회귀 테스트의 「suffix와 겹치는 글자」를 확인한다.
  - 자동 완성처럼 값이 통째로 바뀌는 입력은 이 처리를 거치지 않아 같은 문제가 남아 있다.
- 실제 자동 완성, Firefox·WebKit의 실제 조합과 클립보드, 스크린리더는 확인하지 않았다.

## 라이선스

- Maskito는 Apache-2.0이다(`package.json`의 `license`, [공식 저장소 LICENSE](https://github.com/taiga-family/maskito/blob/main/LICENSE), 2026-11-30 확인). 저장소에 NOTICE 파일은 없다.
- npm 배포본 세 개에는 LICENSE 파일이 없다(설치본 파일 목록으로 확인). `package.json`의 `license` 필드만 있다.
- Tide는 Maskito를 의존성으로 두고 코드를 묶어 배포하지 않는다(unbundle 빌드에서 `@maskito/*` import가 남는다). 그래서 Tide 패키지가 Maskito 코드를 다시 배포하지 않으며 Tide에 추가할 고지는 없다.
- Maskito를 묶어 배포하는 것은 앱이다. 앱이 Apache-2.0 4절(라이선스 사본 제공, 저작권 표시 유지)을 어떻게 지킬지는 앱의 일이다. 배포본에 LICENSE 파일이 없어 앱의 라이선스 수집 도구가 본문을 찾지 못할 수 있다. 이 점이 법적으로 충분한지는 확인하지 못했다.

## Consequences

- 앱 번들: `NumberFormatInput`이 min+gzip 약 5.5KB 커진다(18.8KB → 24.3KB, React 제외, Tide `Input` 포함, 같은 방법으로 잼). `formatNumber`만 쓰는 앱은 바뀌지 않는다.
- 의존성: `@maskito/core`·`@maskito/kit`·`@maskito/react` 5.6.1이 더해진다. react-number-format은 `formatNumber`에만 남는다.
- `@maskito/react`에는 `"use client"`가 없어 Tide의 Component·hook 파일이 직접 적는다.
- Maskito 공식 문서는 React에서 `onInput`을 권한다. Tide는 `onInput`으로 값을 받고, 앱의 `onInput`·`onChange`는 그대로 부른다. 조합이 끝날 때 합성 `input` 이벤트가 한 번 더 온다. 입력 칸에 직접 붙인 네이티브 `beforeinput` 처리기는 Tide가 다시 처리할 때 보내는 합성 이벤트도 받는다.
