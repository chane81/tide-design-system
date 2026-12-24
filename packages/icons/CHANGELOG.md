# @tide-tds/icons

## 0.30.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.29.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.28.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.27.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.26.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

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

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.17.0

### 호환되지 않는 변경 (minor)

- [#87](https://github.com/chane81/tide-design-system/pull/87) [`ea63843`](https://github.com/chane81/tide-design-system/commit/ea63843b390e1a8265c97e1f2445aa22c6969272) [@chane81](https://github.com/chane81) - 아이콘 기본 선 두께(`strokeWidth`)를 2에서 1.5로 바꿨다. 렌더 기준이라 크기와 상관없이 화면에서 1.5px로 그려진다.

  - `strokeWidth`를 넘기지 않는 아이콘과 Component 안 아이콘(Button·Select·Combobox·Alert·Dialog 닫기 등)이 모두 얇아진다.
  - 전 두께가 필요하면 `strokeWidth={2}`를 넘긴다. 굵은 글자 옆처럼 강조할 때, 14px 같은 작은 아이콘이 흐려 보일 때 고른다.
  - Checkbox 체크·대시(3)와 Spinner(2px)는 그대로다.

## 0.16.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.15.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.14.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.13.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.12.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.11.5

### 기능 추가와 수정 (patch)

- [#72](https://github.com/chane81/tide-design-system/pull/72) [`c240ceb`](https://github.com/chane81/tide-design-system/commit/c240ceb47f61e7887733ab9c523c3909a081322b) [@chane81](https://github.com/chane81) - 공개 Props마다 Tide props만 담은 `XxxOwnProps` 타입(예: `ButtonOwnProps`, `IconOwnProps`)을 더했다. Component에 마우스를 올리면 JSDoc에 Tide props 이름 목록이 보인다. 기존 `XxxProps`가 받는 props는 그대로다.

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

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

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

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.9.1

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.9.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.8.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.7.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.6.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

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

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.2.1

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.2.0

변경 없음. 다른 Tide 패키지와 같은 버전으로 맞췄다.

## 0.1.0

### 호환되지 않는 변경 (minor)

- [`81183fd`](https://github.com/chane81/tide-design-system/commit/81183fdd015ecf3c197ebe410fb9a4d9dc8a801b) [@chane81](https://github.com/chane81) - Tide 첫 공개 릴리스입니다. `@tide-tds/components` 하나를 설치하면 Foundation과 아이콘이 함께 설치됩니다. 설치 방법은 문서 사이트의 「시작하기」를 따릅니다.

  - `@tide-tds/foundation`: 컬러(Role 6개, light/dark Theme, 대비 검사), 타이포그래피, radius·그림자·포커스 표시, 움직임·쌓임 단계 Token과 Tailwind CSS 연동, tailwind-merge 설정을 제공합니다.
  - `@tide-tds/icons`: Lucide 기반 아이콘 2,029개를 Tide 이름(`PlusIcon` 등)으로 제공합니다. 쓰지 않는 아이콘은 번들에 들어가지 않습니다.
  - `@tide-tds/components`: `VisuallyHidden`, `Typography`, `Spinner`를 제공합니다. 모두 서버 컴포넌트로 쓸 수 있습니다.
