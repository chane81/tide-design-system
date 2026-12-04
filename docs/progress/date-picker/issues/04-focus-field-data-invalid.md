# 04. `focus-field` `data-invalid` 판, group 입력 class, Field의 group 입력 자동 연결

Status: resolved
Type: task
Blocked by: 03

## 문제

DatePicker의 입력 칸은 `<input>`이 아니라 세그먼트를 담은 group `<div>`다. 지금 입력 모양(`inputBaseClass`)은 `<input>` 자신의 `focus:`·`aria-invalid:`·`disabled:`에 기대고, foundation `focus-field` utility도 오류 판을 `&[aria-invalid="true"]`로만 고른다. `group` 역할에는 `aria-invalid`를 쓸 수 없어 오류 상태의 포커스 halo가 primary 색으로 그려진다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md) 「입력 칸 모양」).

DatePicker는 Field 안에서 `group`을 주지 않아도 label이 연결되어야 한다(티켓 03 결정). 지금 Field는 `group`이 없으면 `<label for={controlId}>`를 그리는데, group `div`와 세그먼트는 `<label for>`로 이름을 받을 수 없다.

## 범위

- **foundation:** `scripts/build.ts`의 `@utility focus-field`에 `&[data-invalid]` 판을 더한다. 색은 기존 `aria-invalid` 판과 같다(ADR 0026). 기존 판은 그대로 둔다.
- **components:** `_internal/constants/inputClass.ts`에 group용 class를 `inputBaseClass` 옆에 더한다.
  - 테두리·바탕·글자·둥글기는 `inputBaseClass`와 같다. 크기는 `inputSizeClass`를 그대로 쓴다.
  - 상태: 포커스는 `focus-within:`(또는 세그먼트 포커스만 고르는 `has-[…]:`), 오류는 `data-invalid:`, disabled는 `data-disabled:`.
  - 달력 버튼은 group 안에 들어간다. 버튼에 포커스가 있을 때 group halo와 버튼 자체 포커스 표시(ADR 0032·0034)가 겹치지 않게 정한다. 고른 방법을 Comments에 적는다.
  - 이 class는 06에서 처음 쓴다. `inputBaseClass`와 함께 바뀌어야 해서 같은 파일에 둔다(ADR 0045).
- **Field 자동 연결(components `Field`·`_internal/hooks/useFieldControl.ts`):**
  - 안쪽 입력이 Field context로 「group 입력」임을 알리는 길을 더한다(예: context에 등록 함수, 또는 입력이 쓰는 hook). 알리면 Field label은 `<label for>` 대신 `id`만 가진 요소가 되고, 입력은 `labelId`를 `aria-labelledby`로 쓴다. `<Field group>`을 준 경우와 같은 결과다.
  - 제약: Field는 서버 컴포넌트다. context를 읽고 바꾸는 부분은 client 모듈에 둔다(`"use client"`). 서버 HTML과 hydration 첫 화면이 어긋나지 않게 하고, 고른 방법과 첫 렌더 동작을 Comments에 적는다.
  - `group`을 직접 준 Field, 알리지 않는 입력(Input·Textarea·Select·Combobox·NumberFormatInput·CheckboxGroup·RadioGroup 등)의 동작은 바뀌지 않는다.
  - 이 연결을 쓰는 곳은 06의 DatePicker다. 이 티켓에서는 테스트용 입력으로 검증한다.
- `inputBaseClass`를 쓰는 기존 Component(Input·Textarea·Select 트리거·Combobox)의 모양은 바뀌지 않는다.

## 완료 조건

- foundation 테스트(`test/tailwind.test.ts` 등)에 `data-invalid` 판이 생성 CSS에 들어가는지 더한다.
- Field 테스트(`Field.test.tsx`): 「group 입력」임을 알리는 입력을 `group` 없이 넣어도 label이 `aria-labelledby`로 이름이 되고 `<label for>`가 남지 않는지, 설명·오류·`invalid`·`disabled`·`required` 연결이 유지되는지
- 기존 Field 사용처 회귀: Input·Textarea·Select·Combobox·NumberFormatInput의 `<label for>` 연결, CheckboxGroup·RadioGroup의 `<Field group>` 연결 테스트가 그대로 통과한다(빠진 경우가 있으면 더한다)
- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과
- smoke-next `next build` 통과(`--affected`의 smoke가 돌린다)
- changeset 필요: foundation(`focus-field` 동작 추가). bump 단계는 기존 changeset 관례를 따른다. components도 필요(Field 동작 추가)

## Comments

### 2026-12-04 구현

- **foundation:** `@utility focus-field`에 `&[data-invalid]` 판을 더했다(색은 `aria-invalid` 판과 같다). `test/tailwind.test.ts`에 생성 CSS 검사를 더했다.
- **group class:** `inputClass.ts`에 `inputGroupClass`. `inputBaseClass`와 같은 테두리·바탕·글자·둥글기에 `flex items-center`를 더했고, 상태는 `data-invalid:`·`data-disabled:`다. placeholder 판은 없다(세그먼트 자리표시 색은 06에서 정한다).
- **버튼 포커스 겹침:** halo를 `has-[:focus:not(button)]:focus-field`로 건다. 버튼이 아닌 안쪽 요소(세그먼트)에 포커스가 있을 때만 group halo가 보이고, 달력 버튼에 포커스가 가면 group halo는 꺼지고 버튼 자체 `focus-ring`만 보인다. 세그먼트 role(`spinbutton`, iOS의 `textbox`)에 기대지 않으려고 `button` 제외로 골랐다. 그래서 group 안 포커스 가능한 요소는 세그먼트와 `<button>`뿐이어야 한다. `inputClass.test.tsx`(browser)로 평소 모양이 `inputBaseClass`와 같은지, 오류·disabled·버튼 포커스를 확인했다.
- **Field 자동 연결:** `_internal/hooks/useFieldGroupControl.ts`(`"use client"`)가 `useLayoutEffect`로 Field context의 `registerGroupInput`을 부른다. 등록 상태는 새 client Component `Field/components/FieldLabelledControl.tsx`가 갖고 label과 context provider를 함께 그린다. Field는 서버 컴포넌트로 남는다. hook은 `id`·`aria-labelledby`·`aria-describedby`와 `invalid`·`disabled`·`required` boolean을 돌려준다(group에는 `aria-invalid`를 붙이지 않고 입력이 `data-*`나 세그먼트로 옮긴다).
- **첫 렌더:** 서버 HTML과 hydration 첫 렌더는 `<label for>`로 같다. hydration 커밋 직후 layout effect에서 `<span id>`로 바뀌어 칠하기 전에 반영된다. JS가 오기 전에는 `<label for>`가 group을 가리키지만 효과가 없을 뿐 깨지지 않는다. `renderToString` + `hydrateRoot` 테스트로 recoverable error가 없는 것을 확인했다(react 19.3.1. 서버에서 `useLayoutEffect` 경고가 없는 것은 설치된 react-dom 번들로 확인).
- 기존 연결 회귀: Input·Textarea·NumberFormatInput `<label for>` 테스트를 Field 테스트에 더했다. Select·Combobox(`label.htmlFor`), CheckboxGroup·RadioGroup(`Field group`) 기존 테스트는 그대로 통과한다.
- 검사를 위해 components `vitest.config.ts` 사전 번들에 `react-dom/server`를 더했다.
- 검증: `pnpm turbo run typecheck test build smoke --affected`(13 task, docs 스토리 테스트 포함), `pnpm lint`, `pnpm format:check` 통과.
- 확인하지 못한 것: 실제 스크린리더, span이 된 label을 눌렀을 때 첫 세그먼트로 포커스를 옮기는 동작(지금은 아무 일도 없다. 06에서 정한다), RSC 경계에서의 hydration은 smoke `next build`만 거쳤고 브라우저로 열어 보지는 않았다.
