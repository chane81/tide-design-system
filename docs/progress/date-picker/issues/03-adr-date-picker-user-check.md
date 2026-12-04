# 03. ADR 0045의 「사용자 확인 필요」 항목 정하기

Status: resolved
Type: grilling
Blocked by: 01, 02

## 문제

[ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)는 사용자 결정(2026-12-04)과 기본안을 적었다. 판단이 갈리는 네 가지는 사용자가 정해야 한다. 정하지 않아도 05·06은 기본안으로 구현할 수 있지만, 06의 `format` 토큰과 locale·Field 연결은 공개 API라 배포 전에 정한다.

## 범위

ADR 0045 「사용자 확인 필요」 목록:

1. `format` 토큰 대소문자: 소문자 `yyyy-mm-dd`(사용자 제안) / Unicode 관례 `yyyy-MM-dd`(나중에 분 `mm`과 겹치지 않음)
2. 앱 전체 locale: `locale` prop만(기본 `ko-KR`) / Tide용 locale provider를 더함
3. Field 연결: `<Field group>` 안내만 / Field가 DatePicker용 label을 따로 처리(label 누르면 첫 세그먼트 포커스)
4. Home/End: React Aria 기본(그 달) / APG(그 주)로 덮어씀

## 완료 조건

- 네 항목의 결정을 ADR 0045에 반영한다(「사용자 확인 필요」에서 「사용자 결정」으로 옮김).
- 기본안과 다르게 정한 항목은 05·06 티켓 범위를 고친다.

## Answer

2026-12-04 사용자 결정. [ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md) 「사용자 결정」에 옮겼다.

1. `format` 토큰은 Unicode 관례 `yyyy-MM-dd`(대소문자 구분, 월 `MM`). 기본값 `"yyyy-MM-dd"`, 빈 칸 자리표시 `yyyy`·`MM`·`dd` → 06·07
2. `locale` prop만 둔다(기본 `ko-KR`). Tide 전역 locale provider는 만들지 않고, 앱 바깥 `I18nProvider`가 닿지 않는다는 점을 MDX에 안내한다 → 06·07
3. Field가 알아서 처리한다. `group`을 빠뜨려도 DatePicker가 Field context로 group 입력임을 알려 label이 `aria-labelledby`로 연결된다. Field 수정은 04에 넣었다 → 04·06
4. Home/End는 React Aria 기본(그 달의 첫날·마지막 날) → 05

## Comments
