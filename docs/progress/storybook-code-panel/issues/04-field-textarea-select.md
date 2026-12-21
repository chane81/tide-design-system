# 04. 예시 코드·Controls 점검: Field·여러 줄 입력·Select

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-04.md`다.

| 파일                                                    | story | args를 받지 않는 `render` |
| ------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Field.stories.tsx`    | 13    | 4                         |
| `apps/docs/src/stories/components/Textarea.stories.tsx` | 7     | 2                         |
| `apps/docs/src/stories/components/Select.stories.tsx`   | 7     | 6                         |
| 합계                                                    | 27    | 12                        |

예상 작업량: 중간.

## 주의할 스토리

- Field는 Field 자체가 주제이므로 예시 코드에 남긴다. `Validation`은 상태를 쓴다.
- Textarea는 `meta.render`를 쓰는 story가 4개다. `meta.render`를 바꾸면 모두 바뀌므로 함께 비교한다.
- Select `Controlled`·`InForm`: 상태를 쓴다. 시범의 Combobox 같은 이름 예시를 참고한다. play가 있는 story가 4개다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-12-21 Field·Textarea·Select 27개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | Component | 2번(args)                                                                         | 3번(dynamic)                              | 4번(따로 적은 코드)  |
    | --------- | --------------------------------------------------------------------------------- | ----------------------------------------- | -------------------- |
    | Field     | 기본, 설명, 오류, 필수, 비활성, Textarea, Do 2개, Don't(「잘못된 입력」만 적는다) | 폼, 묶음, Don't(placeholder를 label 대신) | 입력하며 검사하기    |
    | Textarea  | 기본, 줄 수, 오류, 비활성, Do, Don't                                              | size                                      | 없음                 |
    | Select    | 기본, 묶음·아이콘·비활성 옵션, Do, Don't                                          | size                                      | 제어, 폼 제출과 오류 |

  - Field: Field가 주제라 args 예시는 원래대로 Field와 children이 코드에 나온다(이미 기준에 맞아 고치지 않았다). 폼은 Switch form처럼 `onSubmit`을 감싸는 `div` decorator로 옮겼다. form의 배치 class와 버튼을 감싼 안쪽 `div`는 코드에 보인다. 빌드본에서 버튼과 Enter로 제출해도 화면이 이동하지 않고 입력값이 남았다.
  - Textarea: `meta.render`(바깥 `div`와 「문의 내용」 Field)를 없애고, 이를 쓰던 4개(기본·줄 수·비활성·Do)에 `inField("max-w-sm", { label: "문의 내용" })` decorator를 붙였다. Don't는 `inField`로 「우편번호」 Field를 옮기고 `rows: 3`을 args에 뒀다. 오류는 「보통은 Field의 error로 정한다」가 주제라 Field를 render에 남기고 바깥 `div`만 decorator로 옮겼다. `inField`는 `error`를 받지 않지만 이 이유로 고칠 필요가 없었다.
  - Select: 옵션 상수(`fruits`)를 children으로 넣으면 Fragment가 코드에 섞이므로 args 예시는 옵션을 render에 바로 적었다. 상수는 제어 render에만 남았다. Don't(동작 실행)는 Field가 없어 폭 `div`만 decorator로 옮겼다. 따로 적은 코드 2개는 시범의 Combobox 제어·폼과 같은 모양이고, `고른 값`·`제출한 값` 출력은 사용법의 일부라 class 없는 `<output>`으로 남겼다.
  - 따로 적은 코드: Field 입력하며 검사하기(상태로 error를 정한다), Select 제어·폼 제출과 오류. 세 코드 모두 render와 같은 label의 Field를 갖는다.
  - Controls: 공통 args를 모두 뺐다. Textarea의 `size`·`rows`와 Select의 `size`가 처음에 선택되어 있지 않다(화면은 기본값 md·3줄). Textarea `placeholder`는 글자가 보이는 기본·줄 수의 args로 옮겼다. Select의 `children: null`은 children이 선택 prop이라 뺐다. Controls 탭이 나오지 않는 스토리는 8개다(Field 4, Textarea 1, Select 3). 전에는 args를 받지 않는 render에도 meta args가 보였다.
  - Controls를 바꿔도 화면이 바뀌지 않는 값: Select 기본·묶음·Do와 Textarea 오류·비활성의 `defaultValue`(처음 한 번만 읽는다), Select 기본의 `name`(화면에 보이지 않는다). dev에서 Storybook 채널로 args를 바꿔 `size`(Textarea·Select), `rows`, `disabled`(Textarea 오류, Select 묶음), `placeholder`(Select Don't), `label`(Field 기본)은 화면과 Code가 함께 바뀌는 것을 확인했다.
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, 고치기 전후 빌드본, play 뒤): 27개 모두 픽셀이 같다. DOM은 react-aria가 만드는 id를 빼면 3개만 다르다. Field 폼은 decorator `div`가 더해졌고, Textarea 오류·비활성은 값에 가려 보이지 않던 `placeholder` 속성이 빠졌다.
  - 코드 확인: 빌드본과 dev 모두 27개의 Code 탭과 "Show code"가 같다. 빌드본과 dev의 코드도 서로 같다(Component 이름 포함, `BusIcon` 등 아이콘도 그대로). `&quot;`, `React.Fragment`, `() => {}`는 나오지 않는다. 따로 적은 3개는 적은 문자열 그대로 나온다.
  - 따로 적은 코드 확인: 빌드본 화면에 나온 코드 3개를 임시 `.tsx`로 옮겨 typecheck를 통과했다. dev에서 렌더하니 「이메일」 입력, 「과일」·「배송 지역」·「포장」 Select의 접근 가능한 이름이 label과 같았다. 이메일에 `@`를 넣으면 `aria-invalid`가 풀리고, 비우기를 누르면 `고른 값: 없음`이 되고, 비운 채 주문하면 제출되지 않고 배송 지역 트리거로 포커스가 간다. 임시 파일은 지웠다.
  - play: Select 4개(기본·묶음·Do·Don't)의 play는 바꾸지 않았다. 트리거를 찾는 `open`이 글자를 확인하지 않아 `args`에서 읽을 값이 없다. 문서 앱 테스트(a11y·play 포함 340개)를 통과했다. 원래 검사를 끈 Field Don't(placeholder를 label 대신)만 그대로 꺼져 있다.
  - 새 Storybook 옵션은 쓰지 않았다. `source.type`·`source.code`·`source.language`·`controls.disable`은 시범과 같다.
  - 확인 못 함: dark Theme와 hover·포커스 상태의 픽셀, 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기. 정적 서버(python `http.server`)에서 스토리를 처음 열 때 가끔 모듈을 받지 못해 다시 열었다. 다시 열면 정상이라 서버 문제로 보고 원인은 찾지 않았다.
