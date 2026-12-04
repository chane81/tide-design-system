# 02. DatePicker 기술 구현 리서치

Status: resolved
Type: research

## 질문

DatePicker를 어떤 기술 경로로 만드는가? 값 타입, 의존성, Tide 내부 모듈(Field·입력 class·오버레이)과의 연결, 파일 구조, 테스트 방법은 어떻게 되는가?

## Answer

[docs/research/date-picker-implementation.md](../../../research/date-picker-implementation.md)

- React Aria hooks(react-aria 3.53.1·react-stately 3.51.0) + Tide 마크업. `@internationalized/date`를 직접 선언한다.
- 공개 값은 ISO 날짜 문자열, `CalendarDate`는 내부 전용. 사용자 결정은 [ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)에 모았다.
