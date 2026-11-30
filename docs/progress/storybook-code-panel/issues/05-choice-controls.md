# 05. 예시 코드·Controls 점검: 선택 컨트롤

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-05.md`다.

| 파일                                                    | story | args를 받지 않는 `render` |
| ------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Checkbox.stories.tsx` | 12    | 11                        |
| `apps/docs/src/stories/components/Radio.stories.tsx`    | 10    | 7                         |
| `apps/docs/src/stories/components/Switch.stories.tsx`   | 11    | 10                        |
| 합계                                                    | 33    | 28                        |

예상 작업량: 큼.

## 주의할 스토리

- Checkbox `Indeterminate`, Radio `Controlled`, Switch `Controlled`: 상태를 쓴다.
- Radio는 `meta.render`를 쓰는 story가 3개다. `meta.render`를 바꾸면 모두 바뀌므로 함께 비교한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-11-30 Checkbox·Radio·Switch 33개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | Component | 2번(args)                          | 3번(dynamic)                                                                  | 4번(따로 적은 코드) |
    | --------- | ---------------------------------- | ----------------------------------------------------------------------------- | ------------------- |
    | Checkbox  | 기본, 글자 없이, Do                | size, shape, 색, 묶음, 가로 묶음, 오류, 비활성, Don't                         | indeterminate       |
    | Radio     | 기본, 가로 묶음, 비활성, Do, Don't | size, 색, 선택 모양, 오류                                                     | 제어                |
    | Switch    | 기본, Do, Don't(label 없이 둔다)   | 켜짐과 꺼짐, size, 색, 비활성, Field와 함께, form 제출, Don't(저장을 눌러야…) | 제어                |

  - Field: 이름·설명·오류 연결이 주제인 Checkbox 묶음·오류, Radio 오류, Switch Field와 함께에는 남겼다. 주제가 아닌 Checkbox 가로 묶음·Don't와 Radio 기본·가로 묶음·비활성·Do·Don't에서는 decorator로 옮겼다. `inField`는 `group`을 받지 않아 decorator를 스토리 파일에 적었다.
  - Radio: `meta.render`에서 Field를 빼고, `meta.render`를 쓰는 3개(기본·가로 묶음·Do)에 decorator를 붙였다. 비활성과 Don't는 RadioGroup 하나뿐이라 시범의 Combobox처럼 render가 `args`를 받는다. Checkbox의 묶음 예시는 args가 Checkbox의 것이고 CheckboxGroup의 것이 아니라 3번으로 했다.
  - 따로 적은 코드: 세 예시 모두 상태 코드가 주제다. 제어 2개의 `선택: …`·`지금: …`은 확인용 출력이라 코드에서 뺐다(화면에는 있다). Radio 제어는 render처럼 `<Field label="배송 방법" group>`을 남겼고, Checkbox·Switch의 이름은 children이다.
  - Switch form 2개: form이 주제라 코드에 남겼다. form의 `onSubmit`은 자동 코드에 `onSubmit={() => {}}`로 나온다. 이 함수는 제출할 때 스토리 화면이 새로 열리는 것만 막으므로, 감싸는 `div` decorator의 `onSubmit`으로 옮겼다. form의 배치 class는 코드에 보인다. form 안쪽에 `div`를 더해 class를 옮기면 그 `div`도 코드에 나온다. 빌드본에서 버튼과 Enter로 제출해도 화면이 이동하지 않았다.
  - Controls: 공통 args를 모두 빼서 Checkbox·Switch의 `size`·`color`와 Radio의 `orientation`(가로 묶음 제외)이 처음에 선택되어 있지 않다(화면은 기본값 그대로). 필요한 `children`과 `defaultValue`는 스토리 args로 옮겼다. 3번·4번 스토리 22개는 Controls 탭이 나오지 않는다. 글자 없이에는 `aria-label`이 더 보이고, Switch Do에는 `defaultChecked`가 켜져 있다.
  - Controls를 바꿔도 화면이 바뀌지 않는 값: Checkbox·Switch의 `defaultChecked`, RadioGroup의 `defaultValue`. 처음 한 번만 읽으므로 Code만 바뀐다. `size`·`color`·`orientation`·`disabled`·`children`·`aria-label`은 화면과 Code가 함께 바뀌는 것을 확인했다(Controls 입력 대신 Storybook 채널로 args를 바꿨다).
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, 고치기 전후 빌드본): 33개 모두 픽셀이 같다. DOM은 decorator `div`가 더해진 Switch form 2개만 다르다. Docs의 본문과 Props 표 글자는 세 문서 모두 같다.
  - 코드 확인: 빌드본과 dev 모두 33개의 Code 탭과 "Show code"가 같다. 빌드본과 dev의 코드도 서로 같다. `&quot;`와 `React.Fragment`는 나오지 않는다. 따로 적은 3개는 적은 문자열 그대로 나온다.
  - 따로 적은 코드 확인: 빌드본 화면에 나온 코드를 임시 `.tsx`로 옮겨 typecheck를 통과했다. 렌더하니 체크박스 4개, 라디오 묶음과 라디오 2개, 스위치의 접근 가능한 이름이 render와 같았고 상태도 바뀌었다. 임시 파일은 지웠다.
  - 새 Storybook 옵션은 쓰지 않았다. `source.type`·`source.code`·`source.language`·`controls.disable`은 시범과 같고, 자동 코드가 함수를 `() => {}`로 바꾸는 것은 설치본 10.6.6의 코드에서 확인했다.
  - 세 파일에는 play 테스트가 없다. a11y 설정은 바꾸지 않았다. 원래 검사를 끈 Switch Don't(label 없이 둔다)만 그대로 꺼져 있다.
  - 확인 못 함: dark Theme와 hover·포커스 상태의 픽셀, 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기.
- 2026-11-30 빌드본의 Component 이름 확인 (에이전트)
  - 최신 main(`cead1c9`)으로 rebase했다. 충돌은 없었고, 이 티켓의 스토리와 티켓 02, 문서 앱 공용 설정은 main에서 바뀌지 않았다.
  - `keepNames` 없이 33개(자동 코드 30개, 따로 적은 코드 3개)를 확인했다. 빌드본과 dev의 Code 탭, "Show code"까지 네 코드가 33개 모두 글자까지 같다. 깨진 이름이 없어서 고치기 전 main의 빌드본은 만들지 않았다.
  - 대조: 같은 빌드본에서 Combobox의 자동 코드 6개는 이름이 깨졌다(`ComboboxItem` → `U`, `ComboboxSection` → `br`, `SelectItem` → `en`). dev에서는 정상이다. 이 티켓은 Combobox를 바꾸지 않았다.
  - 확인 못 함: `keepNames`를 넣은 빌드본. 선택 컨트롤의 이름이 깨지지 않은 이유는 찾지 않았으므로, 다음 빌드에서도 깨지지 않는다고 보장할 수 없다. dev 확인은 처음 두 번 대기 시간이 지나 멈췄고 세 번째에 끝까지 됐다. 멈춘 원인은 찾지 못했다.
