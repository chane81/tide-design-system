# DatePicker

날짜 하나를 고르는 공개 Component `DatePicker`를 더한다. 연·월·일 세그먼트로 치거나 달력 버튼으로 Popover 달력을 열어 고르고, 값과 폼 제출은 ISO 문자열 `"YYYY-MM-DD"`다. React Aria hooks + Tide 마크업으로 만든다([ADR 0045](../../decisions/0045-date-picker-react-aria-iso-string.md)).

- 리서치: [UX·레퍼런스](../../research/date-picker.md), [기술 구현](../../research/date-picker-implementation.md)
- 사용자 결정: 2026-12-04(범위, 값 타입, 입력 방식, `format`, `locale` 기본 `ko-KR`, 기술 경로)

## 티켓

| 번호                                                   | 제목                                                            | 상태            | 차단       |
| ------------------------------------------------------ | --------------------------------------------------------------- | --------------- | ---------- |
| [01](issues/01-research-date-picker-ux.md)             | DatePicker UX·레퍼런스 리서치                                   | resolved        | -          |
| [02](issues/02-research-date-picker-implementation.md) | DatePicker 기술 구현 리서치                                     | resolved        | -          |
| [03](issues/03-adr-date-picker-user-check.md)          | ADR 0045의 「사용자 확인 필요」 항목 정하기                     | resolved        | 01, 02     |
| [04](issues/04-focus-field-data-invalid.md)            | `focus-field` `data-invalid` 판 + group 입력 class + Field 연결 | ready-for-agent | -          |
| [05](issues/05-date-picker-calendar.md)                | DatePicker 내부 달력(Calendar)                                  | ready-for-agent | -          |
| [06](issues/06-date-picker.md)                         | DatePicker(세그먼트 + Popover 달력 + 폼 제출)                   | resolved        | 03, 04, 05 |
| [07](issues/07-date-picker-docs.md)                    | DatePicker 문서(스토리·MDX)                                     | resolved        | 06         |
| [08](issues/08-date-range-picker.md)                   | DateRangePicker(2차)                                            | needs-triage    | 07         |
| [09](issues/09-open-on-focus.md)                       | 입력 칸 포커스로 달력 열기                                      | resolved        | 07         |
| [10](issues/10-year-month-view.md)                     | 달력 연도·월 화면                                               | resolved        | 09         |
| [11](issues/11-date-unavailable-preset.md)             | `isDateUnavailable` 주말 프리셋과 요일 정보                     | resolved        | 10         |
| [12](issues/12-default-error-message.md)               | DatePicker 기본 오류 문구                                       | resolved        | 11         |
| [13](issues/13-form-library.md)                        | 폼 라이브러리(react-hook-form·zod)와 함께 쓰기                  | resolved        | 12         |

## 단계

1. **기반(병렬):** 04(foundation utility + 입력 class + Field group 자동 연결)와 05(의존성 + 내부 달력)는 서로 기대지 않는다.
2. **1차 Component:** 06. 03의 결정(`format` 토큰 `yyyy-MM-dd`, `locale` prop만, Field 자동 연결)을 따른다.
3. **문서:** 07.
4. **2차:** 08. 정할 것을 사용자와 확인한 뒤 나눈다.

## 범위 밖

- 날짜+시간(`granularity`), 타임존
- 프리셋(오늘·지난 7일 등)
- 월·연·주·분기 picker, 여러 날짜 선택
- 연·월 드롭다운(제목 클릭으로 여는 연도·월 화면은 티켓 10), `firstDayOfWeek` prop
- 지우기 버튼, 고르면 닫기 끄기
- 공휴일 표시, 음력
- 공개 `Calendar`(인라인 달력)·`DateField`(달력 없는 입력)
- 작은 화면에서 Dialog로 바꾸기, native `<input type="date">`로 바꾸기
