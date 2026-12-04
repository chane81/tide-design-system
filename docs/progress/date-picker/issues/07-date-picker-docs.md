# 07. DatePicker 문서(스토리·MDX)

Status: resolved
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

### 2026-12-04 구현

- `apps/docs/src/stories/components/DatePicker.stories.tsx`(title `Component/DatePicker`)·`DatePicker.mdx`. 스토리: 기본, format, locale(`en-US`·`ko-KR-u-fw-mon`), 선택 제한(`min`·`max`·주말 `isDateUnavailable`), Field와 오류, disabled·readOnly, size, 제어, 폼 제출. 달력을 여는 play는 등장 전환(`getAnimations()`)이 끝난 뒤 `toBeVisible()`을 본다.
- MDX: 값·제출은 늘 `YYYY-MM-DD`, `format` 토큰 대소문자, `locale`은 달력·스크린리더 문구만, 월요일 시작은 확장 태그, 앱 바깥 `I18nProvider`가 닿지 않음, Field에 `group` 불필요, 키보드 표(칸·달력), `@react-aria/optimize-locales-plugin` 안내([React Aria 프레임워크 설정](https://react-aria.adobe.com/frameworks), context7로 확인).
- **스토리 a11y 검사(axe)가 찾은 문제를 components에서 고쳤다(06 코드):**
  - 달력 날짜 칸: 이름 「2026년 12월 1일 화요일」에 보이는 글자 「1」이 낱말로 없어 `label-content-name-mismatch`(WCAG 2.5.3). 이름에 보이는 숫자가 낱말로 없으면 앞에 붙인다(「1, 2026년 12월 1일 화요일」). en-US처럼 이미 있으면 그대로 둔다.
  - 세그먼트: 19×20px라 `target-size`(WCAG 2.5.8). 칸을 최소 24×24px로 했다.
  - Field `error`가 React Aria 검증으로 넘어가 값이 있어도 native 검증이 폼 제출을 막았다. 앱 오류는 표시(`data-invalid`·칸 `aria-invalid`)만 하도록 바꿨다(Combobox와 같다).
  - 같은 내용을 components 테스트에 더했다. 배포 전 수정이라 empty changeset을 썼다.
- 확인하지 못한 것: Storybook을 브라우저로 열어 본 눈 확인(스토리 테스트만 돌렸다), 플러그인 적용 후 번들 크기.
