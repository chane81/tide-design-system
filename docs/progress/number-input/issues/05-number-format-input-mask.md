# 05. NumberFormatInput 패턴 모드

Status: resolved
Type: task
Blocked by: 04

## 문제

전화번호·카드번호처럼 정해진 틀에 숫자를 채우는 입력이 필요하다. 휴대폰 10/11자리처럼 자릿수에 따라 틀이 바뀌는 경우도 처음부터 다룬다.

## 범위

- `mask`(문자열 또는 배열)를 주면 패턴 모드. 모드별 props는 타입으로 섞이지 않는다.
- 값 콜백은 숫자 모드와 같다. 앞자리 0·큰 자릿수는 `digits`를 쓰라고 문서화한다.
- 제어 `value`로 앞자리 0을 넘기는 방법을 정한다.

## Comments

- 2026-11-30 (에이전트)
  - prop 이름은 `mask`. `pattern`은 네이티브 `<input pattern>`(정규식)과 뜻이 달라 피했고 `format`은 라이브러리 이름이다. 타입은 유니온이라 `mask`와 숫자 모드 옵션을 함께 주면 타입 오류다(테스트의 `@ts-expect-error`).
  - `components/MaskModeInput.tsx`: `PatternFormat` 대신 `NumberFormatBase`에 Tide 틀 함수(`libs/maskFormat.ts`)를 넘긴다. 배열이면 자릿수를 담는 가장 짧은 틀을 고른다. 비어 있는 자리 앞의 고정 글자는 그리지 않아(`010-1` → Backspace → `010`) caret이 `-`에 걸리지 않는다. 틀보다 많은 숫자는 받지 않고 앞 값을 지킨다. 전각 숫자는 반각으로 바꾼다.
  - 제어 `value`: 패턴 모드만 `number | string | null`. 문자열은 `digits` 형태라 앞자리 0을 넘길 수 있다. 새 prop 없이 타입만 넓혔다.
  - 확인(Chromium): 휴대폰 11자리 → 10자리로 지우면 `010-123-4567`, 다시 11자리로 `010-1234-5679`. 카드번호 16자리 `digits`는 정확하고 `value`는 safe integer가 아니다. IME 조합 글자 차단.
  - 틀 고정 글자에 숫자를 쓰면(`+82 ##`) 숫자로 읽힌다. JSDoc에 적고 막지는 않았다.
