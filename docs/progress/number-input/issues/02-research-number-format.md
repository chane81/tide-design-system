# 02. 포맷 입력(숫자 포맷·패턴 마스크) 리서치

Status: resolved
Type: research

## 질문

react-number-format처럼 천 단위 구분자, prefix/suffix, 소수 자릿수, 전화번호·카드번호 같은 패턴 마스크를 받아 처리하는 입력을 Tide에 어떻게 넣을지. 선택지(react-number-format 감싸기 / React Aria `useNumberField` / 직접 구현 / 앱에 맡김)를 비교하고, 티켓 01(`type="number"` 유지)과 어떻게 함께 가는지 정한다.

## Answer

[docs/research/number-format-input.md](../../../research/number-format-input.md)

권고: react-number-format 5.4.x를 감싼 별도 Tide Component(숫자 포맷·패턴 마스크)를 만든다. `type="number"` Input은 포맷 없는 숫자용으로 그대로 두고, IME 조합 차단은 티켓 01 로직을 `_internal/hooks/`로 올려 함께 쓴다. 외부 의존 추가라 사용자 승인과 ADR이 먼저다.

## Comments
