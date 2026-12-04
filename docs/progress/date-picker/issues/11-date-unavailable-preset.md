# 11. `isDateUnavailable` 주말 프리셋과 요일 정보

Status: resolved
Type: task
Blocked by: 10

## 문제

0.26.0의 `isDateUnavailable(date: string)`로 주말을 막으려면 앱이 매번 ``new Date(`${date}T00:00`).getDay()`` 같은 함수를 짜야 한다. 날짜만 넘겨 `new Date(date)`로 읽으면 UTC 자정이 되어 UTC보다 느린 시간대에서 하루 앞 요일이 나온다. 주말이 토·일이 아닌 지역도 있다. 사용자 결정(2026-12-04)으로 주말 프리셋과 요일 정보를 더한다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)).

## 범위

- `isDateUnavailable?: "weekend" | ((date: string, info: DateUnavailableInfo) => boolean)`. `"weekend"`는 DatePicker `locale` 기준 주말을 막는다.
- 함수의 두 번째 인자 `{ isWeekend, dayOfWeek }`. `isWeekend`는 `"weekend"`와 같은 판정, `dayOfWeek`는 locale과 무관하게 0 일요일 … 6 토요일. 한 인자 함수는 그대로 동작한다(minor).
- 공개 타입 `DateUnavailableInfo`를 진입점에서 재수출.
- 연도·월 화면의 막힌 날 판정도 같은 경로.
- 막힌 날을 칸에 쳐서 오류가 날 때 기본 오류 문구를 보일 수 있는지 확인. Field 공용 코드를 크게 바꿔야 하면 구현하지 않고 선택지를 남긴다.
- 테스트, 스토리 「선택 제한」을 `"weekend"`로, 주말+공휴일 예시, MDX, ADR 0045, changeset.

## 완료 조건

- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과

## Comments

### 2026-12-04 구현

- 판정: `libs/dateUnavailable.ts`의 `toUnavailableMatcher(isDateUnavailable, locale)`가 prop을 React Aria 판정 함수로 바꾼다. DatePickerGroup과 Calendar가 `useLocale()`로 같은 함수를 만들고, 연도·월 화면의 `shiftYearMonth`도 Calendar가 만든 그 함수를 받으므로 `"weekend"`일 때도 같은 경로다.
- 주말: @internationalized/date 3.12.4 `isWeekend(date, locale)`. locale의 지역(`Intl.Locale#maximize().region`)으로 주말 표를 찾고 없으면 토·일이다. 설치본 표에서 `AE`·`SA` 등은 금·토라 테스트는 `ar-AE`를 쓴다.
- 요일: 같은 버전의 `getDayOfWeek(date, locale, firstDayOfWeek?)`는 locale의 주 시작을 0으로 센다(`ko-KR-u-fw-mon`·`ar-AE`에서 금요일이 4). 세 번째 인자 `"sun"`을 주면 주 시작을 일요일로 고정해 locale과 무관하게 `Date.getDay()`와 같은 값이 된다. `ko-KR`·`ko-KR-u-fw-mon`·`en-US`·`ar-AE`에서 같은 값임을 단위 테스트로 본다.
- 이름: GLOSSARY·진입점에 `…Info` 이름은 없었다. 「막힌 날 판정에 넘기는 정보」라 `DateUnavailableInfo`로 했다.
- 기본 오류 문구(하지 않음): react-stately 3.51.0 `datepicker/utils`의 `getValidationResult`가 `validationErrors`에 locale별 문구(`unavailableDate` 「선택한 날짜를 사용할 수 없습니다.」, `rangeUnderflow`·`rangeOverflow` 「값은 … 이후여야 합니다.」)를 넣는다. min·max 밖 입력도 같은 함수가 같은 경로로 만든다. 다만 두 가지가 걸려 구현하지 않았다.
  - 문구 locale은 DatePicker `locale`(I18nProvider)이 아니라 `navigator.language`를 따른다(브라우저 검증 말풍선과 맞추려는 설계). 영어 브라우저에서는 `ko-KR` DatePicker에도 영어 문구가 나오고, 날짜 형식도 브라우저 locale이다.
  - Field는 서버 Component이고 오류 `<p>`·`aria-describedby`·루트 `data-invalid`를 `error` prop만으로 서버에서 그린다. 안쪽 입력이 문구를 올려 보내려면 오류 문구 그리기와 `describedBy` 계산을 client(`FieldLabelledControl`)로 옮기고 Field context에 문구 등록 함수를 더해야 한다. 모든 입력 Component의 Field 연결에 닿는 변경이다.
  - 선택지: (A) 위처럼 Field가 안쪽 입력의 기본 문구를 받게 바꾼다(Field 공용 변경, 서버/client 경계 이동). (B) DatePicker가 group 아래에 자기 오류 문구를 그린다(Field 밖에서도 보이지만 Field 설명·오류와 순서·모양이 겹치고, Field `error`가 있는지 알려면 context에 값을 더해야 한다). (C) 지금처럼 오류 상태만 보이고 문구는 앱이 Field `error`로 준다(문서에 안내). 이번에는 (C)로 두고 MDX에 적었다.
- 테스트: `libs/dateUnavailable` 단위(ko-KR 토·일, ar-AE 금·토, 두 번째 인자, `dayOfWeek` locale 4개, 한 인자 함수), Calendar(`"weekend"` ko-KR·ar-AE 칸 막힘, 함수 호출 인자), DatePicker(`"weekend"` 달력에서 고를 수 없고 쳐서 넣으면 오류 상태, 연도·월 화면에서 `"weekend"`로 막힌 날이면 값 유지). 기존 한 인자 함수 테스트는 그대로 통과한다.
- 문서: 스토리 「선택 제한」은 `isDateUnavailable: "weekend"`로 바꿔 #143의 `isWeekend`·`limitsCode`를 지웠다(Code 패널이 `"weekend"`를 그대로 보인다). 「주말과 공휴일 막기」 스토리는 함수라 `docs.source.code`로 코드를 보인다. MDX 「고를 수 있는 날 막기」에 `"weekend"`, 인자 표, `new Date(date)` 주의, 오류 문구 동작.
