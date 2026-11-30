# 08. NumberFormatInput 예시 스토리 다듬기

Status: resolved
Type: task
Blocked by: 05, 06

## 문제

예시 코드가 스토리 밖 상수(`phoneMask`)를 가리켜 코드만 보고 따라 쓸 수 없다. 휴대폰 예시가 배열 틀이라 010 번호에 필요한 것보다 복잡하고, args를 쓰지 않는 스토리는 Controls를 바꿔도 예시가 그대로다.

## 범위

- 휴대폰 예시는 010 전용 틀 하나(`"###-####-####"`)로 바꾼다.
- 배열 틀은 「지역번호도 받는 전화번호」 스토리로 나누고, 하이픈이 옮겨지는 시점을 적는다. `02` 번호를 지원한다고 쓰지 않는다.
- props 값을 스토리 안에 직접 적는다. 렌더마다 새 배열이 되어도 값과 caret이 유지되는지 테스트한다.
- args를 쓰지 않는 render 스토리의 Controls 패널을 숨긴다. Docs의 props 표는 그대로 둔다.

## Comments

- 2026-11-30 사용자 승인. 구현 (에이전트)
  - 휴대폰은 `"###-####-####"` 하나, 배열 틀은 「지역번호도 받는 전화번호」로 나눴다. `phoneMask`를 없애고 표시 전용·Do/Don't 값도 스토리 안에 적었다.
  - 렌더마다 새 `mask` 배열: Component는 고치지 않았다. 틀은 렌더마다 다시 계산하고, 라이브러리는 포맷된 글자가 바뀔 때만 상태를 맞춘다. 비제어(편집 중 부모 다시 렌더)와 제어 입력에서 가운데를 고쳐도 값과 caret이 유지되는 것을 테스트로 고정했다.
  - Controls: args를 쓰지 않는 render 스토리 10개에 `parameters.controls.disable: true`(Storybook 10.6.6 타입 `ControlsParameters`). 기본·만 단위는 그대로 보인다.
  - 확인(Chromium, Code 탭 브랜치와 합친 임시 worktree): 10개에서 Controls 탭이 없고, Docs props 표에는 Tide props 15개와 `disabled`가 모두 보인다(16행). 숨기기 전 화면과 나란히 비교하지는 않았다.
  - 남은 점: render 스토리의 예시 코드는 스토리 객체 전체라 `parameters.controls.disable`도 함께 보인다. Docs의 "Show code"도 같다.
