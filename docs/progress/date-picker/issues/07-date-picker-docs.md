# 07. DatePicker 문서(스토리·MDX)

Status: ready-for-agent
Type: task
Blocked by: 06

## 문제

DatePicker를 문서 사이트에서 찾고 쓸 수 있어야 한다. 앱 개발자가 값 모양(ISO 문자열)·`format`·`locale`의 역할 차이와 Field 연결 방법을 알아야 한다.

## 범위

- `apps/docs/src/stories/components/DatePicker.stories.tsx`·`DatePicker.mdx`. 기존 입력 문서(`Select`·`Combobox`·`NumberFormatInput`)의 구성과 [문서 작성 기준](../../../standards/docs-writing.md)을 따른다.
- 스토리: 기본, 제어(값 표시), `format` 예(`yyyy.MM.dd`·`yyyy/MM/dd`·`dd.MM.yyyy`), `locale`(`en-US`, `ko-KR-u-fw-mon` 월요일 시작), `min`·`max`·`isDateUnavailable`, Field 안(설명·오류), `size`, `disabled`·`readOnly`, 폼 제출.
- MDX에 적을 것:
  - 값과 폼 제출은 늘 `YYYY-MM-DD`이고 `format`은 화면 표시만 바꾼다.
  - `locale`은 달력과 스크린리더 문구만 바꾼다. 월요일 시작은 locale 확장 태그로 한다.
  - `format` 토큰은 대소문자를 구분한다(월 `MM`).
  - Field 안에 그냥 넣으면 된다(`group` 불필요).
  - `locale` prop만 있고, 앱 바깥에 둔 `I18nProvider`는 DatePicker에 닿지 않는다.
  - 키보드 표(세그먼트, 달력).
  - 번들: `@react-aria/optimize-locales-plugin`으로 앱이 쓰는 언어만 남길 수 있다는 안내 한 단락(설정 예시는 플러그인 공식 문서 링크로).
- 외부 디자인 시스템 이름은 쓰지 않는다.

## 완료 조건

- 문서 앱 스토리 테스트 포함 `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과
- smoke-next `next build` 통과
- changeset: packages를 바꾸지 않으면 필요 없다

## Comments
