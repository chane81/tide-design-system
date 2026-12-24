# @tide-tds/foundation

## 0.30.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.29.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.28.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.27.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.26.0

### 호환되지 않는 변경 (minor)

- [#130](https://github.com/chane81/tide-design-system/pull/130) [`d36268d`](https://github.com/chane81/tide-design-system/commit/d36268d3e8e6d7e9550b66a6ccf051d2775a8909) [@chane81](https://github.com/chane81) - `animate-caret-blink` utility를 더합니다. 입력 커서를 직접 그리는 곳(DatePicker 칸)이 1초 주기로 깜빡이게 합니다. 대비 쌍에 `text-default`·`text-muted` × `bg-primary-subtle`(4.5:1)을 더했습니다.

- [#130](https://github.com/chane81/tide-design-system/pull/130) [`d5ba385`](https://github.com/chane81/tide-design-system/commit/d5ba385dd5ca6474ca452a125d0ffa9d3c00c64b) [@chane81](https://github.com/chane81) - `focus-field` utility가 `data-invalid` 속성이 붙은 요소도 오류 모양(`border-danger` 테두리, `border-danger-subtle` halo)으로 그립니다. `aria-invalid`를 쓸 수 없는 `group` 역할 입력(세그먼트 날짜 입력 등)을 위한 것입니다. 기존 `aria-invalid="true"` 동작은 그대로입니다.

## 0.25.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.24.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.23.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.22.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.21.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.20.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.19.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.18.3

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.18.2

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.18.1

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.18.0

### 호환되지 않는 변경 (minor)

- [#90](https://github.com/chane81/tide-design-system/pull/90) [`61fe005`](https://github.com/chane81/tide-design-system/commit/61fe005b46002af45a8bcced508b25034a928292) [@chane81](https://github.com/chane81) - Tabs의 고른 표시가 탭을 바꾸면 이전 탭에서 새 탭으로 미끄러진다(300ms, ease-out). 누름과 키보드(화살표, Home·End)가 같게 움직이고, 움직임 줄이기에서는 바로 옮겨진다.

  - `Tabs`에 `shape` prop을 더했다. `underline`(기본값)은 지금 밑줄 모양이고, `box`는 옅은 탭 목록 바탕 위에 고른 탭을 둥근 사각형 바탕으로 보인다. 루트에 `data-shape`가 붙는다.
  - 처음 그릴 때, 탭 글자·창 크기가 바뀔 때, 숨었다가 보일 때는 움직이지 않고 바로 놓인다.
  - `TabList` 안에 고른 표시 요소(`aria-hidden` span) 하나가 탭 앞에 생긴다.
  - foundation: 새 Semantic Token `bg-inset`(`--tide-bg-inset`, light gray-50 / dark gray-900)을 더했다. 표면보다 한 단계 들어간 바탕이고, 안에 표시가 떠 있는 곳(`box` 모양 Tabs 탭 목록)에 쓴다. 대비 쌍 `text-default`·`text-muted`·`text-primary` × `bg-inset`(4.5:1), `border-primary` × `bg-inset`(3:1)을 등록했다.
  - 조상에 transform scale·zoom이 있어도(Dialog 등장 등) 고른 표시가 탭 자리에 맞게 놓인다.

## 0.17.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.16.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.15.0

### 기능 추가와 수정 (patch)

- [#79](https://github.com/chane81/tide-design-system/pull/79) [`a773216`](https://github.com/chane81/tide-design-system/commit/a77321648ee2bf752b09289a924200aee1c6e36b) [@chane81](https://github.com/chane81) - 고른 `Radio`를 원 전체를 채우는 대신 canvas 바탕 + 2px accent 테두리 + 가운데 점(`md` 10px, `sm` 8px)으로 그린다(ADR 0035). props와 class 이름은 그대로라 코드는 고칠 것이 없다.

  - hover·누름은 바탕만 accent subtle·subtle-active가 되고 테두리·점 색은 그대로다. 오류면 테두리와 점이 모두 danger이고 hover·누름 바탕도 danger subtle 계열이다. 비활성이면 회색이다. forced-colors에서는 테두리·점이 `Highlight`다.
  - 버그 수정: 아무것도 고르지 않은 라디오 묶음(모든 radio가 `:indeterminate`)에서 Checkbox용 indeterminate 모양이 걸려 원이 모두 accent로 차던 문제를 고쳤다. 이제 회색 테두리의 빈 원이다.
  - 오류(`invalid`) `Checkbox`가 체크·indeterminate면 채움도 `Checkbox` 색 대신 danger solid(hover·누름 danger solid-hover·solid-active)이고 표시는 흰색이다. 오류가 아닌 `Checkbox` 모양은 그대로다.
  - 대비 쌍에 `border-<Role> × bg-<Role>-subtle-active`(3:1)를 더했다.

## 0.14.0

### 호환되지 않는 변경 (minor)

- [#78](https://github.com/chane81/tide-design-system/pull/78) [`2876342`](https://github.com/chane81/tide-design-system/commit/287634235dd14ac1a0f52066d78205d5d82e8838) [@chane81](https://github.com/chane81) - `focus-ring`에 요소에 붙은 2px 링을 더해 테두리 없는 요소의 포커스 표시도 표면과 3:1 이상이 되게 했다(ADR 0034). 모양이 바뀌는 변경이다.

  - `focus-ring`: 요소에 붙은 2px 링(accent `border`, light 600 / dark 400단계) + 그 바깥 3px halo(accent `subtle-border`)를 그린다. 퍼짐이 3px에서 5px가 됐다. primary 링 × 표면은 light 4.70:1, dark 5.57:1이다(이전 halo만일 때 1.46:1).
  - 바탕이 accent `solid`인 요소에 `focus-ring`을 직접 썼다면 `focus-visible:inset-ring-2 focus-visible:inset-ring-(color:--tide-bg-canvas)`를 함께 붙인다. 링이 바탕과 같은 색이라 안쪽 canvas 2px 틈이 있어야 떨어져 보인다. Button·IconButton `solid`와 켜진 Switch는 Component가 붙인다.
  - 여러 줄로 나뉜 링크도 줄마다 링을 닫는다(`box-decoration-break: clone`).
  - Alert 닫기 버튼의 링은 파스텔 글자 색(on-subtle)이라 subtle 바탕과 4.5:1 이상이다.
  - `focus-field`, `--tide-focus-ring-width`(3px), 포커스 색 규칙, forced-colors 동작은 그대로다. 대비 쌍에 `border-<Role> × bg-<Role>-subtle`(3:1)을 더했다.

## 0.13.0

### 호환되지 않는 변경 (minor)

- [#77](https://github.com/chane81/tide-design-system/pull/77) [`1ab4621`](https://github.com/chane81/tide-design-system/commit/1ab46216a148d97124b762766249ad9ac8acb77d) [@chane81](https://github.com/chane81) - primary solid가 흰 글자 대비 4.5:1(WCAG AA)을 넘도록 blue-600을 `#1e7bd8`에서 `#2f6fe0`(4.70:1)으로 바꿨다. `primary` Role과 `data-color="blue"`의 solid(hover `#285fc1`, 누름 `#2659b3`)와 light 테두리·포커스 테두리가 함께 바뀐다. 다른 blue 단계, 파스텔 바탕, 글자 색, dark 테두리는 그대로다. Token 이름과 Utility class도 그대로라 코드는 고칠 것이 없다.

## 0.12.0

### 호환되지 않는 변경 (minor)

- [#74](https://github.com/chane81/tide-design-system/pull/74) [`3a86124`](https://github.com/chane81/tide-design-system/commit/3a86124807e6a00625695319438e1c77855bcea5) [@chane81](https://github.com/chane81) - blue 스케일을 다시 만들었다. 앵커 blue-500이 `#3183f5`에서 `#148cfc`로 바뀌고, 50~950 모든 단계가 더 선명한 파랑이 된다. `primary` Role의 solid(600 `#1e7bd8`)·글자·테두리·포커스 링과 파스텔 바탕도 함께 바뀐다. Token 이름과 Utility class는 그대로다.

- [#75](https://github.com/chane81/tide-design-system/pull/75) [`5d8e512`](https://github.com/chane81/tide-design-system/commit/5d8e51292c0b15e9ab56e20da3f1ecbcfd8e4c1c) [@chane81](https://github.com/chane81) - 포커스 표시를 간격 없는 3px halo 하나로 통일했다(ADR 0032). 깨지는 변경이 있다.

  - `focus-ring`: outline 2px + offset 2px 대신 요소 바깥 3px halo만 그린다. 테두리 색은 바꾸지 않는다.
  - `focus-field`: inset 1px 대신 테두리(1px 그대로)를 포커스 테두리 색으로 바꾸고 3px halo를 그린다. 오류 입력창(`aria-invalid="true"`)은 테두리 `border-danger`, halo `border-danger-subtle`이다.
  - 포커스 색은 요소의 색(accent)을 따른다. halo는 accent `subtle-border`(200 / dark 800단계), 테두리는 accent `border`(600 / dark 400단계)다. `data-color`가 없으면 Theme 기본 accent(primary)다. 새 Token은 없다.
  - `--tide-focus-ring-width`가 2px에서 3px가 됐다. `--tide-focus-ring-offset`과 `focusRing.offset`을 지웠다.
  - halo는 표면과 3:1에 못 미친다(light 약 1.5:1). 파스텔 테두리 대비 제외 이유에 halo를 덧붙였다.
  - halo는 Tailwind ring 자리에 그려 `shadow-*`와 함께 써도 그림자가 남는다. forced-colors에서는 투명 outline이 시스템 색으로 그려진다.
  - Checkbox·Radio는 `focus-field`로 바뀌어 포커스 중에 상자 테두리가 accent 색(오류면 빨강)이 된다. Button·IconButton은 `outline`만 `focus-field`이고 나머지 variant는 halo만 보인다.

## 0.11.5

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.11.4

### 기능 추가와 수정 (patch)

- [#69](https://github.com/chane81/tide-design-system/pull/69) [`5ae6d81`](https://github.com/chane81/tide-design-system/commit/5ae6d810a0a8c884ba0928b65d133109b1d83232) [@chane81](https://github.com/chane81) - npm 검색에 걸리도록 세 패키지 `package.json`에 `keywords`를 더했다. 배포 코드 변경은 없다.

## 0.11.3

### 기능 추가와 수정 (patch)

- [#65](https://github.com/chane81/tide-design-system/pull/65) [`f6849f8`](https://github.com/chane81/tide-design-system/commit/f6849f8688cc4fd073b73c3806c0ea37d3190cfc) [@chane81](https://github.com/chane81) - 공개 타입·Token의 JSDoc을 1~2줄로 다듬었다. 동작과 공개 API는 그대로다.

- [#59](https://github.com/chane81/tide-design-system/pull/59) [`1cba8b7`](https://github.com/chane81/tide-design-system/commit/1cba8b746955c959f62103b6f72e16ab17112349) [@chane81](https://github.com/chane81) - 소스의 상대 import에서 확장자(`.ts`/`.tsx`)를 뺐다(tsconfig `moduleResolution: "bundler"`). 배포 결과물(JS·d.ts)은 변경 전과 같아 동작과 공개 API는 그대로다.

## 0.11.2

### 기능 추가와 수정 (patch)

- [#58](https://github.com/chane81/tide-design-system/pull/58) [`a871bce`](https://github.com/chane81/tide-design-system/commit/a871bce14db131018dca0744fbc2c13721514a49) [@chane81](https://github.com/chane81) - 소스에서 `return` 앞에 빈 줄을 넣었다(lint 규칙 `padding-line-between-statements`). 빈 줄만 바뀌어 동작과 공개 API는 그대로다.

## 0.11.1

### 기능 추가와 수정 (patch)

- [#49](https://github.com/chane81/tide-design-system/pull/49) [`cc3b73a`](https://github.com/chane81/tide-design-system/commit/cc3b73a108c88f1713ccab84a61236fcdd951ed1) [@chane81](https://github.com/chane81) - `dist` 안 원본 파일 이름을 camelCase로 바꿨다(`color-family.js` → `colorFamily.js` 등). 공개 import 경로(`@tide-design/foundation`, `/internal`, `/color-family`, `/tailwind-merge`, CSS 파일)는 그대로라 앱 코드는 바꿀 것이 없다. `dist` 파일 경로를 직접 import했다면 subpath로 바꾼다.

## 0.11.0

### 호환되지 않는 변경 (minor)

- [#45](https://github.com/chane81/tide-design-system/pull/45) [`495e135`](https://github.com/chane81/tide-design-system/commit/495e135327108dd2c401edf99bb771e2327f0894) [@chane81](https://github.com/chane81) - npm 패키지 이름을 `@tide-tds/*`에서 `@tide-design/*`로 바꿨다. 옛 패키지를 지우고 새 이름으로 설치한 뒤, import와 CSS `@import` 경로의 `@tide-tds/`를 `@tide-design/`로 바꾼다.

  ```sh
  pnpm remove @tide-tds/components @tide-tds/icons
  pnpm add @tide-design/components @tide-design/icons
  ```

  ```css
  @import "@tide-design/components/styles.css";
  ```

  CSS 변수(`--tide-*`), Utility class, Component와 props 이름은 그대로다.

## 0.10.0

### 호환되지 않는 변경 (minor)

- [#34](https://github.com/chane81/tide-design-system/pull/34) [`a02f2cf`](https://github.com/chane81/tide-design-system/commit/a02f2cf9ea442976cb3b345b8ead1e0a5001f2df) [@chane81](https://github.com/chane81) - 오류 입력창(`aria-invalid="true"`)의 포커스 표시를 오류 색으로 바꿨다(ADR 0026). 포커스 중에는 border와 inset 1px를 둘 다 `border-danger`로 그려 1px → 2px 빨강이 된다. 빨간 border 안쪽에 파란 포커스 inset이 겹쳐 보이던 문제(특히 `focus-field`를 variant 없이 쓸 때)가 없어진다. Input·Textarea·Select·Combobox가 함께 바뀐다.

## 0.9.1

### 기능 추가와 수정 (patch)

- [#33](https://github.com/chane81/tide-design-system/pull/33) [`115a8e6`](https://github.com/chane81/tide-design-system/commit/115a8e63748d6979a971b4fb5d7197fc56936b70) [@chane81](https://github.com/chane81) - `defineColorFamily` JSDoc 예시 스케일을 Tide 방식으로 만든 값(브랜드 색 문서 예시와 같은 값)으로 바꿨다. 동작은 그대로다.

## 0.9.0

### 호환되지 않는 변경 (minor)

- [#30](https://github.com/chane81/tide-design-system/pull/30) [`143de89`](https://github.com/chane81/tide-design-system/commit/143de894fbe3ceb70fafa003bfb058938c4f8d28) [@chane81](https://github.com/chane81) - Button·IconButton `outline`·`ghost`의 호버·누름을 같은 색 파스텔로 채운다(ADR 0025). 호버는 `faint`, 누름은 `subtle`이고 글자 색은 그대로다. `neutral`만 지금처럼 색 없이 덮는다(`bg-hover`·`bg-active`). 대비 쌍에 `text × faint`(4.5:1)를 더하고 쓰지 않게 된 Role 글자 × `bg-hover`·`bg-active`를 지웠다. 앱 계열(`tide-color build`)도 `text × faint`를 4.5:1로 검사한다.

## 0.8.0

### 호환되지 않는 변경 (minor)

- [#28](https://github.com/chane81/tide-design-system/pull/28) [`4662ed6`](https://github.com/chane81/tide-design-system/commit/4662ed6c8c1e80d0773d0e0a6c252c8d4c29b599) [@chane81](https://github.com/chane81) - solid를 덜 진하게 바꿨다. 모든 색 계열의 600 단계를 이전 값에서 OKLCH 밝기 +0.03, 채도 ×0.85(상한 0.12)로 옮겼고 색상은 그대로다(blue-600 `#3c70bb` → `#4e7aba` 등). `solid`·`solid-hover`·`solid-active`, light `border`·`outline-focus`가 함께 밝아진다. solid 위 흰 글자 대비는 4.18~4.62:1로 solid 위 글자 하한 4:1(ADR 0023)을 지킨다. `text-muted`(light)는 gray-600이 흰 표면 위 4.5:1에 못 미쳐 gray-700으로 옮겼다. Token 이름은 그대로라 코드는 깨지지 않지만 화면 색이 바뀐다.

### 기능 추가와 수정 (patch)

- [#27](https://github.com/chane81/tide-design-system/pull/27) [`5eeee3e`](https://github.com/chane81/tide-design-system/commit/5eeee3e6f9a59b5a8bee4ac58dc188c388f103fe) [@chane81](https://github.com/chane81) - 입력창(Input·Textarea·Select·Combobox)을 클릭하면 outline이 잠깐 보였다 사라지던 문제를 고쳤다. `focus-field`가 평소에도 투명 outline을 두어 `transition-colors`가 outline 색을 글자색에서 투명으로 150ms 동안 전환했다. 이제 평소에는 outline이 없고, 투명 outline은 forced-colors(고대비) 모드에서만 둔다.

## 0.7.0

### 호환되지 않는 변경 (minor)

- [#25](https://github.com/chane81/tide-design-system/pull/25) [`94fa278`](https://github.com/chane81/tide-design-system/commit/94fa2781c885a5380d0ef93086b997e0e9810abd) [@chane81](https://github.com/chane81) - 대비 하한을 상태별 세 등급으로 나눴다(ADR 0023). 정지 상태 글자는 4.5:1, hover·누름 같은 일시 상태 글자와 solid 위 글자(`on-solid`)는 4:1, 경계·포커스 표시·thumb 같은 UI 요소는 3:1이다. 공개 타입 `ContrastMinRatio`(`4.5 | 4 | 3`)를 더했고 `ContrastPair["minRatio"]`가 이 타입이 된다. `contrastPairs`의 등급이 바뀌고 Switch 꺼짐 누름 thumb 쌍 5개(3:1)가 늘었다. `tide-color build`도 같은 등급으로 앱 계열을 검사한다. 색 값은 바뀌지 않는다.

## 0.6.0

### 호환되지 않는 변경 (minor)

- [#17](https://github.com/chane81/tide-design-system/pull/17) [`5a628b0`](https://github.com/chane81/tide-design-system/commit/5a628b008205f3eeba345d8d005941ce4c4d9b90) [@chane81](https://github.com/chane81) - Primitive 색 스케일 값을 바꾸고 장식 계열 `purple`·`mint`를 더했습니다(ADR 0022). Token 이름은 그대로라 코드는 깨지지 않지만 화면 색이 달라집니다.

  - blue·green·amber·red·cyan의 50·100·200·300·950을 계열마다 파스텔 바탕·테두리·글자에 맞춰 다시 정했습니다. blue·green·red는 600~900의 채도도 낮췄습니다(red만 상한이 조금 높습니다). amber 400은 `#ca9734`가 되어 연한 단계(50~400)가 노랑 쪽으로 옮겨 갔습니다. 400·500과 gray, 앵커 `blue-500`(`#3183f5`)은 그대로입니다.
  - `purple`·`mint`는 Role이 없는 장식 계열입니다. 다른 계열처럼 `--tide-color-purple-*` Primitive, 계열 변수 묶음(`--tide-purple-solid` 등), `[data-color="purple"]` 규칙, Primitive Utility class(`bg-purple-500` 등)가 생기고 `ColorFamily`·`ColorFamilyName` 타입에 들어갑니다. `Role`에는 들어가지 않습니다. 의미 표시(성공, 경고 등)에는 Role을 씁니다.
  - 대비 쌍은 light·dark 모두 기존 기준(텍스트 4.5:1, UI 3:1)을 통과합니다. 가장 빠듯한 쌍은 `text-on-solid` × `bg-success-solid` 4.70:1입니다.

- [#20](https://github.com/chane81/tide-design-system/pull/20) [`edb3f2e`](https://github.com/chane81/tide-design-system/commit/edb3f2e94319c7c77f714e650ba7043263e521d2) [@chane81](https://github.com/chane81) - 슬롯 규칙을 넓히고 새 슬롯과 무채색 호버 Token을 더했습니다(ADR 0022). 기존 Token·Utility class 이름은 그대로라 코드는 깨지지 않지만 화면 색이 달라집니다.

  - 새 슬롯 `faint`(가장 옅은 바탕), `on-subtle`(subtle·faint 위 글자), `subtle-border`(파스텔 테두리)가 생겼습니다. accent Utility class `bg-accent-faint`, `text-accent-on-subtle`, `border-accent-subtle`과 Role Token `bg-<role>-faint`, `text-<role>-on-subtle`, `border-<role>-subtle`을 씁니다. neutral의 `on-subtle`은 `text-default`입니다.
  - 호버·클릭은 단계를 바꾸지 않고 덮습니다. light subtle은 100에 gray-950을 4%·8%, dark subtle은 950에 white를 6%·10%, solid는 600에 black을 14%·20% 덮은 값입니다. dark `faint`는 gray-950과 950을 반씩 섞은 값입니다. 모두 빌드할 때 hex로 계산해 CSS에 넣습니다.
  - `text`는 light 700, dark 300이 되었고 light `subtle`은 100이 되었습니다.
  - 색이 없는 바탕의 호버·클릭용 공통 Token `bg-hover`·`bg-active`를 더했습니다(light gray-950 4%·8%, dark white 6%·10%).
  - `defineColorFamily`의 덮어쓸 값에 덮기·섞기를 쓸 수 있고, `tide-color build`의 대비 검사가 새 쌍(on-subtle × faint·subtle 3단계, text × bg-hover·bg-active)으로 돕니다.
  - 대비 쌍은 light·dark 모두 기존 기준(텍스트 4.5:1, UI 3:1)을 통과합니다. 파스텔 테두리는 꾸밈이라 검사에서 뺐습니다.

## 0.5.1

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.5.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.4.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.3.2

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.3.1

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.3.0

### 기능 추가와 수정 (patch)

- [`1dd619e`](https://github.com/chane81/tide-design-system/commit/1dd619e4812766f3784cd033c9d00ca6f67109d0) [@chane81](https://github.com/chane81) - `Alert`를 추가했습니다. 화면 안에서 상태나 알릴 내용을 보여 주는 표면(radius `lg`, 역할 경계와 subtle 배경)이고 `"use client"`가 없어 서버 컴포넌트에서 바로 씁니다. `color`는 Role만 받습니다(앱이 더한 Role 포함, 기본 `info`). `info`·`success`·`warning`·`danger`는 모양이 다른 상태 아이콘(장식용)을 쓰고, `neutral`·`primary`·앱 Role은 `info`와 같은 아이콘입니다. `title`(제목), `children`(본문), `role`(`"alert"`·`"status"`, 기본은 역할 없는 정적 표시), `onClose`(주면 닫기 IconButton이 생기는 제어형 콜백), `closeLabel`(기본 `"닫기"`)을 받습니다. foundation 대비 쌍에 역할 경계 × 같은 역할 subtle(3:1)과 포커스 표시 × 역할 subtle(3:1)을 더했습니다. 기존 Token 값은 바뀌지 않습니다.

## 0.2.1

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.2.0

### 호환되지 않는 변경 (minor)

- [`0bed231`](https://github.com/chane81/tide-design-system/commit/0bed23130717e2d45da4f6ec76e0e1cdb37ad987) [@chane81](https://github.com/chane81) - 색 이름(Color)과 앱 브랜드 색 계열을 더했습니다. 기존 Role class(`bg-primary-solid` 등)와 `--tide-*` 변수는 이름과 값이 그대로입니다.

  - `@tide-tds/foundation`: `data-color`로 Role 6개와 색 계열 6개(`blue`, `gray`, `green`, `amber`, `red`, `cyan`) 중 하나를 고르고, accent class(`bg-accent-solid`, `bg-accent-subtle`, `text-accent`, `text-accent-on-solid`, `border-accent` 등)로 칠합니다. 색 계열마다 Theme별 변수 묶음(`--tide-blue-solid` 등)과 accent 변수(`--tide-accent-*`)가 생겼습니다.
  - `@tide-tds/foundation/color-family`: `defineColorFamily`로 앱 브랜드 계열을 정의하고 `tide-color build brand.ts > brand.css`로 CSS를 만듭니다. light·dark 대비를 검사해 기준에 못 미치면 exit 1로 실패합니다.

- [`3c1e391`](https://github.com/chane81/tide-design-system/commit/3c1e3912a7bc2f6682b1ad8fbf75d67894426df6) [@chane81](https://github.com/chane81) - Role과 색 계열 이름을 따로 등록합니다. Button·IconButton·Link의 `color`는 Role만 받습니다.

  - `@tide-tds/foundation`: `RoleRegistry`와 `ColorFamilyRegistry` interface, `ColorFamilyName`, `TideRole` 타입을 냅니다. `Role`은 `keyof RoleRegistry`이고, `Color`는 `Role | ColorFamilyName`입니다. 앱이 이름을 더하지 않으면 `Role`은 지금과 같은 6개입니다.
  - `@tide-tds/components`: 위 타입을 다시 냅니다. 앱은 `declare module "@tide-tds/components" { interface RoleRegistry { brand: true } }`로 Role을 더하고 `<Button color="brand">`로 씁니다. 색은 `tide-color build`로 만든 CSS를 씁니다. `blue`, `gray` 같은 색 계열 이름은 Badge·Tag 같은 장식 Component용입니다.

## 0.1.0

### 호환되지 않는 변경 (minor)

- [`81183fd`](https://github.com/chane81/tide-design-system/commit/81183fdd015ecf3c197ebe410fb9a4d9dc8a801b) [@chane81](https://github.com/chane81) - Tide 첫 공개 릴리스입니다. `@tide-tds/components` 하나를 설치하면 Foundation과 아이콘이 함께 설치됩니다. 설치 방법은 문서 사이트의 「시작하기」를 따릅니다.

  - `@tide-tds/foundation`: 컬러(Role 6개, light/dark Theme, 대비 검사), 타이포그래피, radius·그림자·포커스 표시, 움직임·쌓임 단계 Token과 Tailwind CSS 연동, tailwind-merge 설정을 제공합니다.
  - `@tide-tds/icons`: Lucide 기반 아이콘 2,029개를 Tide 이름(`PlusIcon` 등)으로 제공합니다. 쓰지 않는 아이콘은 번들에 들어가지 않습니다.
  - `@tide-tds/components`: `VisuallyHidden`, `Typography`, `Spinner`를 제공합니다. 모두 서버 컴포넌트로 쓸 수 있습니다.

### 기능 추가와 수정 (patch)

- [`3c5ad7f`](https://github.com/chane81/tide-design-system/commit/3c5ad7f5a14ae2b4a432ce5bd34c783eb799e168) [@chane81](https://github.com/chane81) - duration 2단계(`duration-fast` 150ms, `duration-normal` 300ms), easing `ease-out`, 쌓임 단계 5개(`z-sticky` 100, `z-modal` 200, `z-popover` 300, `z-toast` 400, `z-tooltip` 500)를 더했다. 시간을 적지 않은 `transition-colors` 등도 Tide 기본값(`fast`, `out`)을 따른다.

  - 공개 계약 CSS 변수: `--tide-duration-fast`, `--tide-duration-normal`, `--tide-ease-out`, `--tide-z-<단계>`
  - Tailwind 기본 transition 값(`--default-transition-duration` 150ms, `--default-transition-timing-function` `cubic-bezier(0.4, 0, 0.2, 1)`)을 `--tide-duration-fast`, `--tide-ease-out`으로 바꿨다. 시간을 적지 않은 transition의 곡선이 `ease-out`으로 바뀐다.
  - `ease-in`, `ease-in-out`, 숫자 class(`duration-150`, `z-10`)는 Tailwind 기본값대로 남는다.
  - 단계가 100 간격이라 앱 단계를 사이에 끼울 수 있다(예: `z-[250]`).
  - tailwind-merge 설정에 duration·쌓임 단계 이름을 등록해서 `className`의 `duration-normal`, `z-modal`이 Tide class를 이긴다.
  - Token 객체 `duration`, `easing`, `zIndex`를 루트에서 export한다.

- [`c3badd4`](https://github.com/chane81/tide-design-system/commit/c3badd47219db4e6a6263be2e6fa2c03669fdaa7) [@chane81](https://github.com/chane81) - radius 5단계(`rounded-sm`/`md`/`lg`/`xl`/`full`), 그림자 3단계(`shadow-sm`/`md`/`lg`), 포커스 표시 utility `focus-ring`과 `focus-field`를 더했다. 직접 만든 요소에는 `focus-visible:focus-ring`, `focus:focus-field`로 쓴다.

  - 공개 계약 CSS 변수: `--tide-rounded-<단계>`, `--tide-shadow-<단계>`, `--tide-focus-ring-width`, `--tide-focus-ring-offset`
  - 그림자는 Theme에 따라 `--tide-shadow-color`만 바뀐다. dark에서도 그린다.
  - 오류 입력창(`aria-invalid="true"`)에서도 포커스 중에는 `focus-field`가 이긴다.
  - Tailwind 기본 radius(`rounded`, `rounded-xs`, `rounded-2xl`~`4xl`)와 그림자(`shadow`, `shadow-2xs`, `shadow-xs`, `shadow-xl`, `shadow-2xl`, `inset-shadow-*`, `drop-shadow-*`, `text-shadow-*`)를 지웠다.
  - tailwind-merge 설정에 radius·그림자 이름을 등록해서 `className`의 `rounded-lg`, `shadow-lg`가 Tide class를 이긴다.
  - Token 객체 `radius`, `shadow`, `focusRing`을 루트에서 export한다.
  - Semantic Token `border-raised`(light 투명, dark gray-800)를 더했다. raised 표면은 `border border-raised`로 Theme 분기 없이 경계를 둔다.
