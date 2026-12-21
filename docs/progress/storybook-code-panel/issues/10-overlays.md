# 10. 예시 코드·Controls 점검: 떠 있는 레이어와 Toast

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-10.md`다.

| 파일                                                   | story | args를 받지 않는 `render` |
| ------------------------------------------------------ | ----- | ------------------------- |
| `apps/docs/src/stories/components/Dialog.stories.tsx`  | 8     | 7                         |
| `apps/docs/src/stories/components/Popover.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Tooltip.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Toast.stories.tsx`   | 6     | 6                         |
| 합계                                                   | 26    | 23                        |

예상 작업량: 큼.

## 주의할 스토리

- Dialog `Controlled`, Popover `WithForm`: 상태를 쓴다.
- Toast 6개는 모두 파일 안의 `Demo`를 거친다. 자동 코드에는 `ToastQueue`·`ToastRegion`·`queue.add` 사용법이 나오지 않는다. 기준 4번으로 할지 예시마다 판단한다. 큐는 story마다 따로 만든다.
- story 26개 모두 play가 있고, 열린 요소는 story 루트 밖에 그려진다. 화면은 play가 끝난 뒤 전체 페이지로 비교한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-12-21 Dialog·Popover·Tooltip·Toast 26개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | Component | 2번(args)                          | 3번(dynamic)                             | 4번(따로 적은 코드) |
    | --------- | ---------------------------------- | ---------------------------------------- | ------------------- |
    | Dialog    | 기본, Dialog 안 Select, Don't      | 머리, 크기, AlertDialog, Do(AlertDialog) | 제어와 폼           |
    | Popover   | 기본, IconButton 트리거, Do, Don't | 위치                                     | 제목과 입력         |
    | Tooltip   | 기본, Button 트리거, Do, Don't     | 위치, Popover 위                         | —                   |
    | Toast     | —                                  | —                                        | 6개 모두            |

  - 바깥 배치용 `div`(Dialog 머리·크기, Popover·Tooltip 위치)는 파일마다 `inRow` decorator로 옮기고 render는 Fragment로 뒀다. Tooltip 위치의 `p-8`도 decorator로 갔다. Content 안쪽의 배치 class(`PopoverContent className` 등)는 예시의 일부라 그대로 둔다.
  - AlertDialog를 그리는 2개는 args가 Dialog의 것이라 3번으로 했다(티켓 05의 CheckboxGroup과 같은 판단). Tooltip 「Popover 위」는 바깥이 Popover라 3번이다.
  - Toast: 6개 모두 파일 안의 `Demo`를 거쳐 자동 코드로는 `ToastQueue`·`ToastRegion`·`queue.add`가 보이지 않는다. args 예시로 바꿔도 `onClick={() => {}}`만 남으므로 4번으로 했다. 화면은 그대로 `Demo`가 story마다 큐를 새로 만든다.
  - 따로 적은 코드의 판단:
    - Toast 코드는 큐를 `Example` 밖 모듈에 `const toasts = new ToastQueue()`로 둔다. Toast.mdx 「구조」가 큐를 React 밖(모듈)에 만들라고 안내하고 같은 이름을 쓴다. 상태 예시는 `{ maxVisible: 4 }`를 넘긴다. 액션은 화면처럼 `{ label }`만 둔다.
    - Dialog 제어와 폼: form의 `className="flex flex-col gap-4"`는 남겼다. `DialogContent`의 간격(`flex-col gap-4`)이 form 한 겹에서 끊기므로, 빼면 복사한 Dialog의 제목·입력·버튼 사이 간격이 사라진다. 기준의 「class는 뺀다」와 다르다(판단 보류 1).
    - Popover 제목과 입력: 기준대로 class와 버튼 줄 `div`를 뺐다. `PopoverContent`에는 원래 간격이 없고, 동작과 이름에는 영향이 없다.
    - 이름: Dialog는 `DialogTitle`, Popover는 `aria-labelledby`로 잇는 `h2`, 입력은 render와 같은 `<Field label="새 이름">`이다. `autoFocus`는 열자마자 입력하는 예시라 남겼다.
  - Controls:
    - 2번 11개는 Controls가 보이고, 바꾸면 Code가 바뀐다. 빌드본에서 URL args로 Dialog·Popover `defaultOpen`, Tooltip `delay`·`disabled`·`closeDelay`를 바꿔 Code 첫 줄이 `<Dialog defaultOpen>`, `<Tooltip delay={100}>` 등으로 바뀌는 것을 봤다.
    - 3번·4번 15개는 Controls 탭이 나오지 않는다. 고치기 전에는 26개 모두 Controls가 보였지만, render가 args를 받지 않는 23개는 바꿔도 아무것도 바뀌지 않았다.
    - Toast는 6개 모두 Controls를 숨겨 `ToastRegion`의 `aria-label` 컨트롤이 어디에도 보이지 않는다. Docs의 Props 표에는 그대로 있다(판단 보류 2).
    - play와 부딪치는 값: Dialog·Popover의 `defaultOpen`·`open`과 Tooltip의 `disabled`. play가 트리거를 눌러(포커스해) 열기 때문에, 이미 열려 있으면 닫히고 비활성이면 열리지 않아 play가 실패한다. Code는 바뀐다. 기본 스토리는 고치기 전부터 같다. `defaultOpen`은 처음 한 번만 읽는다.
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, 고치기 전후 빌드본, play가 끝난 뒤 전체 페이지): 26개 중 25개가 픽셀까지 같다. Popover 기본은 첫 비교에서 6픽셀이 달랐다. 이 스토리는 바꾸지 않았고, 전후 빌드본에서 5번씩 다시 찍으니 모두 같은 화면이었다(티켓 11에서도 Popover 기본이 번갈아 나왔다). 열린 요소 수(dialog·alertdialog·tooltip)도 26개 모두 전후가 같다.
  - 코드 확인: 빌드본과 dev 모두 26개의 Code 탭과 Docs "Show code"가 같다. 빌드본과 dev의 코드도 Component 이름까지 서로 같다. 자동 코드에 `&quot;`·`React.Fragment`·깨진 이름이 없고, 바깥 배치용 `div`와 스토리 객체도 나오지 않는다. 따로 적은 8개는 적은 문자열 그대로 나온다. 고치기 전에는 23개가 스토리 객체(`name`·`render`·`play`)를 통째로 보였다.
  - 따로 적은 코드 확인: 빌드본 Code 탭의 8개를 임시 `.tsx`로 옮겨 문서 앱 typecheck와 oxfmt 검사를 통과했다(Popover 코드는 oxfmt 모양에 맞춰 줄을 바꿨다). 같은 파일을 dev에서 렌더했다. Dialog·Popover는 열면 이름이 「이름 바꾸기」, 입력의 이름이 「새 이름」이고 포커스가 입력에 간다. 이름을 바꿔 저장하면 닫히고 트리거가 「이름: 새 프로젝트」로 바뀐다. Toast 6개는 버튼을 누르면 화면과 같은 수(1·4·1·3·1·1)가 뜨고, 각 Toast의 이름이 제목과 같다. 임시 파일은 지웠다.
  - play와 a11y: 26개의 play와 공유 함수(`open`·`show`)는 바꾸지 않았다. 문서 앱 테스트(play·a11y 포함 340개)를 통과했다.
  - 판단 보류:
    1. Dialog 제어와 폼의 form class를 따로 적은 코드에 남길지. 남기면 기준과 다르고, 빼면 복사한 Dialog의 간격이 깨진다.
    2. Toast `aria-label`을 Controls로 바꿔 볼 예시가 필요한지. 필요하면 `ToastRegion`을 args로 받는 예시를 하나 더해야 한다.
  - 확인 못 함: dark Theme와 hover 상태의 픽셀, 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱(Next.js 등)에서 실행하기.
