# 19. react-number-format 대체 라이브러리 리서치

Status: resolved
Type: research

## 질문

react-number-format을 대신할 라이브러리가 있는가? 숫자와 패턴을 라이브러리 하나로 다루는 방법, 각각 다른 것을 쓰는 방법, 그대로 쓰는 방법, Tide가 직접 처리하는 방법을 비교한다. 입력 중 0 채우기는 지금처럼 `fixedDecimalPlaces`를 켜면 하고 끄면 하지 않는다(2026-11-30 사용자 결정).

## Answer

[docs/research/number-input-alternatives.md](../../../research/number-input-alternatives.md)

권고: 지금 바로 바꾸지 않는다. Maskito 5.6.1로 배포하지 않는 시제품을 만들고 실제 휴대폰에서 확인한 뒤 정한다. 시험한 후보 중 모든 조건을 통과하고 숫자와 패턴을 모두 다루는 것은 없었다. 통과하지 못하면 Tide가 직접 처리하는 시제품을 같은 조건으로 비교한다. 도입하려면 사용자 승인과 새 ADR이 필요하다.

## Comments

- 2026-11-30 조사와 실행 비교 완료(에이전트). Tide 구현과 의존성은 바꾸지 않았다.
  - 10번과 12~18번은 다른 로컬 브랜치에서 쓰고 있어 19번을 쓴다.
  - Maskito는 지연·타이머 순서 시험에서 값이 바뀌지 않았다. 하지만 취소할 수 없는 점 입력에서는 값이 틀리고, 조합 중 틀린 값이 콜백으로 간다. 한글은 `formattedValue`에 섞이고, fixed의 숫자 조합에서는 `digits`와 `formattedValue`가 모두 `3..00`, `3.100`, `3.140`을 거친다(2026-11-30 바로잡음. Maskito가 조합이 끝날 때까지 처리를 미루고, 비교용 adapter가 중간 화면을 콜백으로 보낸 것이 원인이다).
  - 지금 Tide도 숫자를 조합으로 보내는 흉내에서 값이 틀렸다(fixed의 `3.14` → `3.00`, `1|234`에 `9` → `12,349`). 별도 티켓으로 다룰지 정해야 한다.
  - 실제 휴대폰과 실제 입력기는 확인하지 못했다.
- 2026-11-30 후속(에이전트): Maskito 시제품을 비교한 뒤 사용자가 교체를 결정했다. [ADR 0043](../../../decisions/0043-number-format-input-maskito.md), [티켓 20](20-number-format-input-maskito.md).
