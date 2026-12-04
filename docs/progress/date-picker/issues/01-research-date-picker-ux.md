# 01. DatePicker UX·레퍼런스 리서치

Status: resolved
Type: research

## 질문

Tide에 날짜를 고르는 Component를 더할 때 어떤 형태를 먼저 만들고 무엇을 뒤로 미룰 것인가? 다른 디자인 시스템과 표준(W3C APG, WCAG)은 날짜 입력을 어떻게 다루는가?

## Answer

[docs/research/date-picker.md](../../../research/date-picker.md)

- 1차는 단일 날짜 DatePicker(세그먼트 입력 + Popover 달력), 2차는 DateRangePicker. 시간·프리셋·월/연 picker·공휴일·음력은 뒤로 미룬다.
- 사용자 결정은 [ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)에 모았다.
