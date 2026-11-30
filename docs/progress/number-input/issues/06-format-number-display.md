# 06. 표시 전용 포맷 `formatNumber`

Status: resolved
Type: task
Blocked by: 05

## 문제

표 안 금액처럼 입력 없이 보여 주기만 하는 숫자도 `NumberFormatInput`과 같은 옵션으로 같은 글자가 나와야 한다.

## 범위

- 형태(함수/Component)와 위치(components/foundation)를 구조 규칙 4·5번으로 정하고 ADR 0042에 근거를 남긴다.
- 입력과 같은 결과인지 테스트로 고정한다. docs 예시.

## Comments

- 2026-11-30 (에이전트)
  - 형태: 함수 `formatNumber(value, options)`. 옵션 타입은 `NumberFormatOptions`(숫자 모드 `NumericFormatOptions` | 패턴 모드 `MaskFormatOptions`, `NumberFormatInput`과 같은 이름). 표 셀·`aria-label`·문자열 조합 어디서든 쓰려고 Component로 감싸지 않았다.
  - 위치: `packages/components/src/NumberFormatInput/libs/formatNumber.ts`, 진입점이 재수출. 같은 결과의 근거가 react-number-format `numericFormatter`와 Tide 틀 함수라 주인은 `NumberFormatInput`이다. foundation에 두면 React peer 라이브러리가 들어가 4번 조건(React·DOM 없이 설명)이 깨진다(ADR 0042).
  - 반올림: 입력 칸(숫자 value)과 함수가 같은 `toNumericString`(`Intl.NumberFormat` en-US, 지수 표기 없음)으로 먼저 반올림한다. 라이브러리 `numericFormatter`는 자르기만 하고 입력 칸은 반올림해서 결과가 달랐던 것을 맞췄다. 숫자 문자열은 반올림하지 않는다.
  - 확인: 단위 테스트(숫자·패턴), 브라우저 테스트로 같은 옵션의 `NumberFormatInput defaultValue`와 글자가 같은지 7가지 조합. smoke-next 서버 컴포넌트(`page.tsx`)에서 `formatNumber`를 바로 불러 `next build` 통과(`"use client"` 없음).
