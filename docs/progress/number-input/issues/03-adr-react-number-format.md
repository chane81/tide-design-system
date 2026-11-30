# 03. ADR·의존성: react-number-format 도입

Status: resolved
Type: task
Blocked by: 02

## 문제

포맷 입력을 react-number-format으로 감싸기로 했다(사용자 결정 2026-11-30). ADR 0004의 「외부 컴포넌트 라이브러리는 쓰지 않는 것이 기본」의 예외라 ADR을 쓰고 의존성을 들인다.

## 범위

- ADR을 `docs/decisions/`에 다음 번호로 쓴다. 공개 API, 모드 전환, 제어 값, 표시 전용 포맷 위치의 근거를 담는다.
- catalog에 `react-number-format`을 넣고 components가 `"catalog:"`로 선언한다. `minimumReleaseAge`는 건드리지 않는다.
- `customInput`에 Tide `Input`을 넣었을 때 Field 연결·ref·`size`·`invalid`·`disabled`, IME 조합 차단이 되는지 프로토타입으로 먼저 확인한다.

## Comments

- 2026-11-30 (에이전트)
  - ADR [0042](../../../decisions/0042-number-format-input-react-number-format.md). catalog `react-number-format: ^5.4.5`. 5.4.5 배포일 2026-03-22라 `minimumReleaseAge: 1440`을 그대로 만족한다(npm `time` 확인). 설치 5.4.5.
  - 프로토타입(Chromium, 버린 테스트 파일): `NumericFormat customInput={Input}`을 Field 안에 두면 label·`aria-describedby`(설명+오류)·`aria-invalid`·`disabled`가 붙고, `getInputRef`가 실제 `<input>`을 가리키고, `size="lg"` class가 그대로다. 라이브러리가 `type="text"`, `inputMode="numeric"`을 넘긴다.
  - IME(CDP `Input.imeSetComposition`): 조합 되돌림 hook을 `onCompositionStart`·`onInput`으로 넘기면 Input이 그대로 `<input>`에 붙인다. `1234` 뒤 `ㄹ`→`라` 조합 중·확정 후 모두 `1,234`, 이어 `5`를 치면 `12,345`. hook 없이도 라이브러리 `onChange`가 비숫자를 지워 칸은 `1,234`였지만, 조합 중 값 변경이 라이브러리까지 가지 않게 hook을 둔다(라이브러리 이슈 #636·#843의 경로).
