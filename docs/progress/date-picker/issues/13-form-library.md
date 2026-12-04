# 13. 폼 라이브러리(react-hook-form·zod)와 함께 쓰기

Status: resolved
Type: task
Blocked by: 12

## 문제

0.28.0([티켓 12](12-default-error-message.md))부터 Field 안 DatePicker는 막힌 날·범위 밖 입력에 기본 오류 문구를 보인다. 앱이 react-hook-form + zod로 문구를 주면, 기본 `mode: "onSubmit"`에서는 제출 전 zod 오류가 비어 있어 Tide 기본 문구가 먼저 보이고 제출 뒤 zod 문구로 바뀐다. 문구가 두 곳에서 와 화면이 흔들린다. 또 제출 실패 때 react-hook-form이 `field.ref.focus()`로 오류 입력에 포커스를 주는데, DatePicker `ref`는 포커스를 받지 않는 루트 group `<div>`다.

## 범위

- Field에 기본 오류 문구를 끄는 prop. 꺼도 입력의 오류 상태(빨간 테두리, `aria-invalid`)와 앱 `error`는 그대로. 서버 HTML은 prop이 없을 때와 같다.
- DatePicker `ref.focus()`가 칸으로 포커스를 옮기는지 확인하고, 아니면 고친다. 공개 ref 타입(`HTMLDivElement`)은 그대로.
- 문서 앱에 react-hook-form·zod·@hookform/resolvers(devDependencies, catalog)와 스토리·play, MDX 절. components 의존성에는 넣지 않는다.
- 테스트, ADR 0045, GLOSSARY, changeset(components minor, docs patch).

## 완료 조건

- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과

## Comments

### 2026-12-04 구현

- prop 이름: 제안 `defaultError`(기본 `true`) 대신 **`noDefaultError`**(기본 `false`). Tide와 React에서 `default*`는 비제어 초깃값(`defaultValue`, `defaultOpen`)이라 `defaultError={false}`가 「처음 오류 없음」으로 읽힌다. 기본으로 켜진 동작을 끄는 boolean은 `no` 접두로 한다는 선례가 있다([ADR 0010](../../../decisions/0010-press-scale-opt-out-prop-name.md) `noPressScale`). 「기본 오류 문구」는 티켓 12부터 쓰는 용어다.
- Field: `FieldRoot`가 `noDefaultError`면 올라온 문구를 context에 넘기지 않는다. 그래서 오류 `<p>`도, 입력 `aria-describedby`의 오류 id도 없다. 루트 `data-invalid`는 올라온 문구가 있으면 그대로 붙는다(입력이 오류 상태이므로). 서버 HTML은 8개 입력에서 prop이 있을 때와 없을 때가 같다(테스트).
- 포커스: react-hook-form 7.92.0 `useController`의 `ref`는 `elm.focus()`를 부르는 객체를 등록하고, 제출 실패 때 `shouldFocusError`(기본 `true`)로 그것을 부른다. 고치기 전 DatePicker에 `ref.focus()`를 부르면 포커스가 `body`에 남았다(테스트로 확인). `useImperativeHandle`로 루트 요소를 그대로 주되 그 요소의 `focus`를 첫 칸 포커스로 바꿨다. 대입(`group.focus = …`)이 아니라 `Object.defineProperty`로 인스턴스에 둔다. Storybook 10.6.6 preview runtime은 `HTMLElement.prototype.focus`를 getter/setter로 바꿔 두어, 대입하면 인스턴스가 아니라 전역 setter로 가서 모든 요소의 `focus`가 바뀐다(Storybook에서 캡처하다 발견, accessor 환경 테스트로 고정). ref는 여전히 같은 `HTMLDivElement`라 타입·`contains`·`getBoundingClientRect` 등이 그대로다. 값이 있어도 첫 칸이다. Field label 누르기, `required` 빈 값 제출과 같은 규칙이고, 빈 곳 누르기의 「값이 있으면 마지막 칸」은 누른 위치를 따르는 규칙이라 코드로 부르는 포커스에는 맞지 않는다.
- zod 4.6.7: 문구는 `error` 매개변수(`message`는 설치본 `v4/core/api.d.ts`에서 deprecated)로 준다. `refine`의 `abort: true`(`v4/core/checks.d.ts`)로 필수 실패 뒤 다른 규칙을 건너뛴다. 값은 비면 `null`이라 `z.string().nullable()`에 `refine`으로 필수를 건다.
- @hookform/resolvers 7.0.10: `zodResolver`는 `@hookform/resolvers/zod`(package `exports` `./zod`)에서 import하고, zod 4 스키마(`_zod`)를 받는 overload가 있다(`zod/dist/zod.d.ts`).
- `<form noValidate>`가 필요하다. 없으면 막힌 날(react-stately가 숨은 input에 custom validity를 건다)에서 브라우저가 제출을 막아 `handleSubmit`이 불리지 않는다. play에서 `noValidate`를 빼면 zod 주말 문구가 나오지 않는 것으로 확인했다.
- 스토리 「react-hook-form·zod」: `Controller` + `Field error={fieldState.error?.message} noDefaultError`, `min="2026-12-07"`·`isDateUnavailable="weekend"`와 같은 zod 규칙. play는 (a) 빈 제출 → 필수 문구와 첫 칸 포커스, (b) 토요일 입력 후 제출 → 주말 문구만(기본 문구 없음), 첫 칸 포커스, (c) 평일로 고쳐 제출 → `2026-12-14`.
- 문서: DatePicker MDX 「react-hook-form·zod와 함께 쓰기」(연결 코드, `mode`별 문구 표, 규칙을 함께 적는 이유, `noValidate`, 요일 계산), 「앱이 할 일」·Props에 `ref.focus()`. Field MDX 「오류 보이기」에 한 줄.
