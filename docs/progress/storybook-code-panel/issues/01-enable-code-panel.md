# 01. Storybook Code 탭 켜기

Status: resolved
Type: task

## 문제

스토리 화면에서 예시 코드를 보려면 Docs 페이지로 가서 "Show code"를 눌러야 한다.

## 범위

- `apps/docs/.storybook/preview.tsx`의 `parameters.docs`에 `codePanel: true`를 더한다. `components`·`container`는 그대로 둔다.
- `docs.canvas.sourceState`는 바꾸지 않는다(Docs 페이지의 "Show code"는 그대로).
- docs changeset.

## Comments

- 2026-11-30 사용자 승인. 구현 (에이전트)
  - 설치본 10.6.6의 `@storybook/addon-docs/dist/manager.js`는 `disabled: (parameters) => !parameters?.docs?.codePanel`이라 직접 켠다.
  - 확인(Chromium, 숫자 포맷 입력 브랜치와 합친 임시 worktree의 NumberFormatInput 스토리):
    - args를 쓰는 스토리(기본·만 단위): `meta.render`의 Field 래퍼까지 포함한 JSX가 나온다. Controls에서 `suffix`를 바꾸면 코드도 바뀐다.
    - args를 쓰지 않는 render 스토리(휴대폰 등): JSX만이 아니라 `name`·`parameters`·`render`가 든 스토리 객체 전체가 나온다. import는 나오지 않는다.
    - Docs 페이지: "Show code"는 처음에 접혀 있고, 누르면 Code 탭과 같은 코드가 나온다. props 표는 켜기 전과 같다.
- 2026-11-30 예시 코드 표시 방법 시험(사용자 결정으로 둘 다 쓰지 않음)
  - `docs.source.transform`: 10.6.6에서 render 스토리의 Code 탭에는 적용되지 않고(Docs에만 적용), args 스토리는 Docs에 두 번 적용된다. decorator에서 `emitTransformCode`를 부르면 Code 탭에도 적용됐지만 채택하지 않았다. 빌드본의 원문은 압축되지 않아 dev와 같은 코드가 나왔다.
  - `docs.source.code`에 스토리마다 직접 적기: 시험한 Combobox에서는 Code 탭과 Docs에 적은 그대로 나왔지만 채택하지 않았다. 자동 코드에서 감싸는 요소를 빼는 방법으로 정했다([티켓 02](02-review-component-stories.md)).
