# @tide-tds/docs

## 0.13.5

### 수정 (patch)

- [#153](https://github.com/chane81/tide-design-system/pull/153) [`c19c1ad`](https://github.com/chane81/tide-design-system/commit/c19c1add9c5a6adc2d1292b7498ffb228ac2ea27) [@chane81](https://github.com/chane81) - `NumberFormatInput` 문서에 「폼 제출(name)」 절을 더해 모드별 제출 값을 표로 보여 줍니다.

- [#160](https://github.com/chane81/tide-design-system/pull/160) [`c6fe395`](https://github.com/chane81/tide-design-system/commit/c6fe39565fbfa0d9af658765e6381078e1854eb1) [@chane81](https://github.com/chane81) - Button·IconButton·Link·아이콘 문서의 예시 코드에 바깥 배치용 요소가 나오지 않습니다. props 예시는 Controls를 바꾸면 코드도 바뀌고, 로딩 예시는 복사해서 쓸 수 있는 코드로 보입니다.

- [#154](https://github.com/chane81/tide-design-system/pull/154) [`f933c3a`](https://github.com/chane81/tide-design-system/commit/f933c3ae3cddd6c70c3d2e38565aed851d5aa795) [@chane81](https://github.com/chane81) - Field·Textarea·Select 문서의 예시 코드에 바깥 배치용 요소와 예시 주제가 아닌 Field가 나오지 않습니다. props 예시는 Controls를 바꾸면 코드도 바뀌고, 상태를 쓰는 예시는 복사해서 쓸 수 있는 코드로 보입니다.

- [#157](https://github.com/chane81/tide-design-system/pull/157) [`d3f4342`](https://github.com/chane81/tide-design-system/commit/d3f43427e0857ac0ca741437d6bd504e7fee95f9) [@chane81](https://github.com/chane81) - Badge·Tag·Avatar 문서의 예시 코드에 바깥 배치용 요소가 나오지 않습니다. 비교 예시는 렌더된 JSX로 보이고, 지우기·비활성 Tag 예시는 복사해서 쓸 수 있는 코드로 보입니다.

- [#155](https://github.com/chane81/tide-design-system/pull/155) [`db3eae6`](https://github.com/chane81/tide-design-system/commit/db3eae6eda0f513737c44097b2d20272d7b6861c) [@chane81](https://github.com/chane81) - Alert·Progress·Spinner·Skeleton 문서의 예시 코드에 바깥 배치용 요소가 나오지 않습니다. props 예시는 Controls를 바꾸면 코드도 바뀌고, Alert의 닫기와 동작 뒤에 알리기 예시는 복사해서 쓸 수 있는 코드로 보입니다.

- [#158](https://github.com/chane81/tide-design-system/pull/158) [`708ed90`](https://github.com/chane81/tide-design-system/commit/708ed90ceef6d243d036e57e0bc5a12c588f73b0) [@chane81](https://github.com/chane81) - Card·Separator·Table·VisuallyHidden·Breadcrumb·Pagination 문서의 예시 코드에 스토리 객체와 바깥 배치용 요소가 나오지 않고, 하위 Component 조합이 렌더된 JSX로 보입니다. Pagination 상태 예시는 복사해서 쓸 수 있는 코드로 보입니다.

- [#156](https://github.com/chane81/tide-design-system/pull/156) [`ff143e1`](https://github.com/chane81/tide-design-system/commit/ff143e1ec64d881fc6603b322360996f9a179eb5) [@chane81](https://github.com/chane81) - Accordion·Tabs·Menu 문서의 예시 코드에 스토리 파일 안의 보조 Component와 바깥 배치용 요소가 나오지 않습니다. props 예시는 Controls를 바꾸면 코드도 바뀌고, 상태를 쓰는 예시는 복사해서 쓸 수 있는 코드로 보입니다.

- [#159](https://github.com/chane81/tide-design-system/pull/159) [`d638087`](https://github.com/chane81/tide-design-system/commit/d638087900d44d8b403297350147e906d1c1ba12) [@chane81](https://github.com/chane81) - Dialog·Popover·Tooltip·Toast 문서의 예시 코드에 바깥 배치용 요소와 스토리 객체가 나오지 않습니다. 하나만 그리는 예시는 Controls를 바꾸면 코드도 바뀌고, 상태를 쓰는 예시와 Toast 예시는 큐·`ToastRegion`·`queue.add`까지 복사해서 쓸 수 있는 코드로 보입니다.

## 0.13.4

### 수정 (patch)

- [#149](https://github.com/chane81/tide-design-system/pull/149) [`dc284a9`](https://github.com/chane81/tide-design-system/commit/dc284a912257b7f5ef9809cdcbb7811397134ed8) [@chane81](https://github.com/chane81) - `DatePicker` 「react-hook-form·zod」 예시를 열면 검사용 입력이 자동으로 진행되던 것을 고쳤습니다. 예시는 빈 폼으로 보이고, 제출 흐름 검사는 숨긴 스토리에서 돕니다.

## 0.13.3

### 수정 (patch)

- [#147](https://github.com/chane81/tide-design-system/pull/147) [`b700543`](https://github.com/chane81/tide-design-system/commit/b700543c0f60d2eac5614c9141a6e6cb48076434) [@chane81](https://github.com/chane81) - `DatePicker` 문서에 「react-hook-form·zod와 함께 쓰기」를 더했습니다. `Controller` 연결 코드, react-hook-form `mode`별로 보이는 문구, 달력 규칙과 zod 규칙을 함께 적는 이유, `<form noValidate>`, 제출 실패 때 포커스를 적고 play가 있는 예시를 붙였습니다. `Field` 문서 「오류 보이기」에 `noDefaultError` 안내를 더했습니다.

## 0.13.2

### 수정 (patch)

- [#145](https://github.com/chane81/tide-design-system/pull/145) [`3502b15`](https://github.com/chane81/tide-design-system/commit/3502b151d7149b472ea2136b96262aa972df818c) [@chane81](https://github.com/chane81) - `DatePicker` 「고를 수 있는 날 막기」에 기본 오류 문구 표와 언어·`format`·Field `error`와의 관계를 적고, 「Field와 오류」 예시에 막힌 날을 쳐서 기본 문구가 보이는 Field를 더했습니다. `Field` 문서 「오류 보이기」에 안쪽 입력의 기본 문구와 `error`가 이긴다는 안내를 더했습니다.

## 0.13.1

### 수정 (patch)

- [#143](https://github.com/chane81/tide-design-system/pull/143) [`3ee723d`](https://github.com/chane81/tide-design-system/commit/3ee723d604c717509704ba718fa427e7ae022177) [@chane81](https://github.com/chane81) - `DatePicker` 「고를 수 있는 날 막기」 절에 `isDateUnavailable="weekend"`, 함수가 받는 객체(`date`·`isWeekend`·`dayOfWeek`) 표와 이전 버전에서 옮기는 방법, `new Date(date)`가 하루 밀릴 수 있다는 주의, 막힌 날을 쳤을 때의 오류 표시를 더했습니다. 「선택 제한」 예시는 `"weekend"`를 쓰고, 주말·매주 수요일·공휴일을 함께 막는 예시를 더했습니다. 「사용 시점」에서 기능 설명이던 줄을 뺐습니다.

## 0.13.0

### 추가와 개편 (minor)

- TDS 0.26.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.12.0

### 추가와 개편 (minor)

- TDS 0.25.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.11.9

### 수정 (patch)

- [#127](https://github.com/chane81/tide-design-system/pull/127) [`79fcef4`](https://github.com/chane81/tide-design-system/commit/79fcef4f18a9ca151d39e5a5983144c252c89d3d) [@chane81](https://github.com/chane81) - `NumberFormatInput` 문서를 `groupStyle`에 숫자를 쓰는 방식으로 고쳤습니다. 주지 않으면 묶지 않는다는 안내와 「자릿수 묶기」 예시를 더하고, 쉼표가 필요한 예시에는 `groupStyle`에 `3`을 줬습니다.

- [#126](https://github.com/chane81/tide-design-system/pull/126) [`82fd510`](https://github.com/chane81/tide-design-system/commit/82fd5108731fd153fa663798c280905ceb5da5b4) [@chane81](https://github.com/chane81) - `NumberFormatInput` 문서에 오류·비활성·읽기 전용 예시를 더했습니다. Controls에서 `readOnly`를 바꿔 볼 수 있습니다.

## 0.11.8

### 수정 (patch)

- [#124](https://github.com/chane81/tide-design-system/pull/124) [`0e72fc2`](https://github.com/chane81/tide-design-system/commit/0e72fc2f2fc6b820264cde788fb2707a02d203e9) [@chane81](https://github.com/chane81) - `NumberFormatInput` 문서에 점·구분자·조합 입력 동작과 `fixedDecimalPlaces`가 치는 중에 0을 채운다는 설명을 고쳐 적었습니다.

- [#121](https://github.com/chane81/tide-design-system/pull/121) [`6042858`](https://github.com/chane81/tide-design-system/commit/6042858a503b8931b2f269b979112265a4e03b63) [@chane81](https://github.com/chane81) - Checkbox·Radio·Switch 문서의 예시 코드에 바깥 배치용 요소와 예시 주제가 아닌 Field가 나오지 않습니다. props 예시는 Controls를 바꾸면 코드도 바뀌고, 상태를 쓰는 예시는 복사해서 쓸 수 있는 코드로 보입니다.

- [#123](https://github.com/chane81/tide-design-system/pull/123) [`b19fd87`](https://github.com/chane81/tide-design-system/commit/b19fd876207f4017135ac0b39c8f59c1c9157773) [@chane81](https://github.com/chane81) - 배포한 문서의 예시 코드에서 아이콘과 `ComboboxItem`·`SelectItem` 같은 Component 이름이 `<yq />`, `<U>`처럼 깨지던 것을 고쳤습니다.

## 0.11.7

### 수정 (patch)

- [#119](https://github.com/chane81/tide-design-system/pull/119) [`5194c10`](https://github.com/chane81/tide-design-system/commit/5194c10f361e03d7335aa8dd2f7b2e7c124ef6f5) [@chane81](https://github.com/chane81) - NumberFormatInput 문서와 예시 코드를 `onValueChange`가 객체 하나를 받는 형태로 고쳤습니다.

- [#117](https://github.com/chane81/tide-design-system/pull/117) [`cbcad4f`](https://github.com/chane81/tide-design-system/commit/cbcad4f786cbb2e928d6275124a4b069ca9d1bac) [@chane81](https://github.com/chane81) - Input·Combobox·NumberFormatInput 문서에서 상태나 함수 호출을 보여 주는 예시는 복사해서 쓸 수 있는 코드로 보입니다. NumberFormatInput에 앞자리 0을 지키는 `digits` 예시를 더했습니다.

## 0.11.6

### 수정 (patch)

- [#114](https://github.com/chane81/tide-design-system/pull/114) [`9201b12`](https://github.com/chane81/tide-design-system/commit/9201b12d33806b570e81716ee6e7749349a44c80) [@chane81](https://github.com/chane81) - NumberFormatInput 문서를 더했습니다(숫자 모드, 만 단위, locale, 휴대폰, 지역번호도 받는 전화번호, 카드번호와 `digits`, 표시 전용 `formatNumber`). Input 문서의 숫자 예시를 NumberFormatInput으로 바꿨습니다.

- [#116](https://github.com/chane81/tide-design-system/pull/116) [`e30fd12`](https://github.com/chane81/tide-design-system/commit/e30fd12349392628e4ebeb21c715e8145f988622) [@chane81](https://github.com/chane81) - 스토리 화면 아래쪽 패널에 예시 코드를 보여 주는 Code 탭을 켰습니다.

- [#116](https://github.com/chane81/tide-design-system/pull/116) [`b0ca817`](https://github.com/chane81/tide-design-system/commit/b0ca8173c8617d95f2f49dff631ca1cc315bfd4f) [@chane81](https://github.com/chane81) - Input·Combobox·NumberFormatInput 문서의 예시 코드에서 감싸는 요소를 뺐습니다. 예시에 쓴 props 값은 Controls에서 보고 바꿀 수 있습니다. 상태 코드나 화면 출력을 보여 주는 예시는 그대로입니다.

## 0.11.5

### 수정 (patch)

- [#111](https://github.com/chane81/tide-design-system/pull/111) [`b430aab`](https://github.com/chane81/tide-design-system/commit/b430aab60e5fe02fa32be06d3e583f268aad7054) [@chane81](https://github.com/chane81) - Checkbox 문서에 `shape` 예시(square·circle)를 더했습니다.

## 0.11.4

### 수정 (patch)

- [#109](https://github.com/chane81/tide-design-system/pull/109) [`d3c34d4`](https://github.com/chane81/tide-design-system/commit/d3c34d448757ade473c1d061ae77e6312be8f9d4) [@chane81](https://github.com/chane81) - 컬러 문서 「검사에서 뺀 Token」에 견본 카드가 보여 주지 않는 이유(포커스 halo의 3:1은 링이 맡는다 등)를 불릿으로 남겼습니다.

- [#106](https://github.com/chane81/tide-design-system/pull/106) [`3a41c87`](https://github.com/chane81/tide-design-system/commit/3a41c8798f418e354e2e60b38391690d34db9ed6) [@chane81](https://github.com/chane81) - 그림자 문서의 CSS 원문 목록을 레이어별 견본(가까운·먼·합침)으로, 대비 검사 제외 Token 목록을 이유별 light·dark 견본 카드로 바꿨습니다.

## 0.11.3

### 수정 (patch)

- TDS 0.18.3 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.11.2

### 수정 (patch)

- TDS 0.18.2 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.11.1

### 수정 (patch)

- TDS 0.18.1 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.11.0

### 추가와 개편 (minor)

- TDS 0.18.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.10.0

### 추가와 개편 (minor)

- TDS 0.17.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.9.0

### 추가와 개편 (minor)

- TDS 0.16.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.8.0

### 추가와 개편 (minor)

- TDS 0.15.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.7.0

### 추가와 개편 (minor)

- TDS 0.14.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.6.0

### 추가와 개편 (minor)

- TDS 0.13.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.5.0

### 추가와 개편 (minor)

- TDS 0.12.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.4.6

### 수정 (patch)

- TDS 0.11.5 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.4.5

### 수정 (patch)

- TDS 0.11.4 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.4.4

### 수정 (patch)

- [#66](https://github.com/chane81/tide-design-system/pull/66) [`4538c43`](https://github.com/chane81/tide-design-system/commit/4538c431cbc9e5fa2f26f2bda3fde417d68cc28c) [@chane81](https://github.com/chane81) - Switch·Checkbox·Badge 문서에 빠져 있던 동작 설명을 더했습니다. Switch의 오류 표시와 `invalid` 우선순위, CheckboxGroup이 값을 모으지 않는다는 점, Badge가 한 줄로만 놓인다는 점입니다. 아이콘·Spinner 문서의 버튼 예시는 Button·IconButton으로 바꿨습니다.

## 0.4.3

### 수정 (patch)

- TDS 0.11.3 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.4.2

### 수정 (patch)

- TDS 0.11.2 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.4.1

### 수정 (patch)

- TDS 0.11.1 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.4.0

### 추가와 개편 (minor)

- TDS 0.11.0 반영. 문서 사이트가 새 TDS 버전의 Component·Token으로 다시 배포된다.

## 0.3.5

### 수정 (patch)

- [#38](https://github.com/chane81/tide-design-system/pull/38) [`ef25a8c`](https://github.com/chane81/tide-design-system/commit/ef25a8c1fbbe73d49870f9ce060578ef03312982) [@chane81](https://github.com/chane81) - 「모양과 깊이」의 `focus-field` 예시가 실제 입력창과 같이 2px 포커스 색으로 보이게 고쳤습니다. 예시의 `border-default`가 포커스 색 border를 덮어 바깥 회색 1px만 남던 문제입니다.

## 0.3.4

### 수정 (patch)

- [#34](https://github.com/chane81/tide-design-system/pull/34) [`c74eefd`](https://github.com/chane81/tide-design-system/commit/c74eefd91af40f786f7ea1fab6ecee864f7063f3) [@chane81](https://github.com/chane81) - 모양과 깊이·Input·Textarea·Select·Combobox·Field 문서를 오류 입력창의 포커스 표시(오류 색 2px)에 맞췄다.

## 0.3.3

### 수정 (patch)

- [#33](https://github.com/chane81/tide-design-system/pull/33) [`83df8f4`](https://github.com/chane81/tide-design-system/commit/83df8f42d65c7e6d9f7dffea83d162d9c7a3bee5) [@chane81](https://github.com/chane81) - Button·IconButton 예시의 앱 브랜드 색을 브랜드 색 문서 예시 스케일과 같은 값으로 바꿨다.

## 0.3.2

### 수정 (patch)

- [#30](https://github.com/chane81/tide-design-system/pull/30) [`681864b`](https://github.com/chane81/tide-design-system/commit/681864b63f84cb7c4fb1818343a4f45c693efc57) [@chane81](https://github.com/chane81) - Button·Color·브랜드 색 문서를 outline·ghost의 같은 색 호버·누름(`faint`·`subtle`)에 맞췄다. 「raised 안 outline·ghost는 `neutral`로」 안내를 지웠다.

## 0.3.1

### 수정 (patch)

- [#27](https://github.com/chane81/tide-design-system/pull/27) [`230e474`](https://github.com/chane81/tide-design-system/commit/230e474008d7dc704590de01ff40b2b25162c41b) [@chane81](https://github.com/chane81) - Button·Input·Textarea·Switch 문서의 size 표를 바뀐 글자 스타일(`sm` 14px, Switch 라벨 `body-*`)에 맞췄다.

- [#27](https://github.com/chane81/tide-design-system/pull/27) [`230e474`](https://github.com/chane81/tide-design-system/commit/230e474008d7dc704590de01ff40b2b25162c41b) [@chane81](https://github.com/chane81) - Foundation 「모양과 깊이」 문서의 `focus-field` 설명을 고쳤다. 투명 outline은 고대비 모드에서만 둔다.

- [#31](https://github.com/chane81/tide-design-system/pull/31) [`a2a59f0`](https://github.com/chane81/tide-design-system/commit/a2a59f06042ee5bbd2e60151e887df5ba0d442b1) [@chane81](https://github.com/chane81) - 「브랜드 색 더하기」 문서가 앱 브랜드 색의 600을 Tide solid처럼 덜 진하게(흰 글자 4:1 이상) 권한다. 권장 범위와 예시 스케일을 새 기준으로 고쳤다.

- [#28](https://github.com/chane81/tide-design-system/pull/28) [`104a6c9`](https://github.com/chane81/tide-design-system/commit/104a6c91d1117ed20c11844d1777d06c1944d2b7) [@chane81](https://github.com/chane81) - story의 axe 대비 검사가 Tide 하한 등급(ADR 0023)을 따른다. solid 위 글자와 대비 쌍 견본의 4:1 등급은 4:1로, 나머지 글자는 4.5:1로 검사한다. 색 스케일·대비 블록은 새 600 값을 보여 준다.

## 0.3.0

### 추가와 개편 (minor)

- [#25](https://github.com/chane81/tide-design-system/pull/25) [`418b7b8`](https://github.com/chane81/tide-design-system/commit/418b7b8363198a48b125ff1e6a427d3a097b8a47) [@chane81](https://github.com/chane81) - 컬러 Foundation 「대비」에 하한 세 등급(글자 4.5:1, 일시 상태·solid 위 글자 4:1, UI 요소 3:1) 표를 더했다. 대비 쌍 표가 등급 이름을 적고, 색 이름별 대비 표가 정지·호버·누름을 나눠 등급마다 최저값을 보여 준다. 브랜드 색 검사 표와 Component 문서의 대비 줄을 새 등급에 맞췄다.

## 0.2.1

### 수정 (patch)

- [#23](https://github.com/chane81/tide-design-system/pull/23) [`7568516`](https://github.com/chane81/tide-design-system/commit/7568516833fe78f43889170c6eae533691900c87) [@chane81](https://github.com/chane81) - 컬러 Foundation 「색 스케일」을 계열 카드와 큰 타일로 바꿨다. 11단계 타일 안에 단계·hex·OKLCH 채도를 적고 글자색은 바탕에 맞춰 대비가 높은 쪽(4.5:1 이상)을 고른다. 계열마다 실제 Badge·Button·Link로 칠한 「쓰임」 견본을 더했다.

## 0.2.0

### 추가와 개편 (minor)

- [#21](https://github.com/chane81/tide-design-system/pull/21) [`5bb63bc`](https://github.com/chane81/tide-design-system/commit/5bb63bccd73b4fc1f05ce3d37a842d365bcb3d40) [@chane81](https://github.com/chane81) - 컬러 문서를 파스텔 강도와 덮기 방식 호버에 맞춰 고쳤다(ADR 0022). 컬러 Foundation에 강도 세 가지(solid·subtle·faint), 파스텔 글자·테두리, `bg-hover`·`bg-active`, 슬롯 규칙 표를 더했고, 브랜드 색 더하기에 스케일 단계별 역할과 권장 범위를 적었다. Badge `faint` 예시를 더하고 Alert·Tag·Avatar·Button·Toast·Pagination·Table의 색 설명을 바뀐 슬롯에 맞췄다.

## 0.1.0

### 추가와 개편 (minor)

- [#11](https://github.com/chane81/tide-design-system/pull/11) [`3a81cf3`](https://github.com/chane81/tide-design-system/commit/3a81cf3890b9fd86b8a0207e09632ef648c6caca) [@chane81](https://github.com/chane81) - Storybook 문서 사이트에 TDS와 따로 가는 버전을 붙였다. 첫 Storybook 릴리스다. 이제 문서 사이트 변경 이력이 이 CHANGELOG에 남는다.
