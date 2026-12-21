# 09. 예시 코드·Controls 점검: 펼침·탭·메뉴

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-09.md`다.

| 파일                                                     | story | args를 받지 않는 `render` |
| -------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Accordion.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Tabs.stories.tsx`      | 9     | 8                         |
| `apps/docs/src/stories/components/Menu.stories.tsx`      | 6     | 5                         |
| 합계                                                     | 21    | 18                        |

예상 작업량: 중간.

## 주의할 스토리

- Accordion `Controlled`, Tabs `Controlled`, Menu `Actions`: 상태를 쓴다.
- story 21개 모두 play가 있다. 구조를 바꿔도 play를 유지하고, 열린 상태의 a11y 검사가 그대로 도는지 확인한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-12-21 Accordion·Tabs·Menu 21개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | Component | 2번(args)                                                           | 3번(dynamic) | 4번(따로 적은 코드) |
    | --------- | ------------------------------------------------------------------- | ------------ | ------------------- |
    | Accordion | 기본, 여러 항목 펼치기, 비활성 항목, Do, Don't                      | —            | 제어                |
    | Tabs      | 기본, 세로 box, 아이콘과 비활성 탭, 세로 탭, 수동 활성화, Do, Don't | 모양         | 제어                |
    | Menu      | 기본, IconButton 트리거, 묶음과 비활성 항목, Do, Don't              | —            | 실행과 위치         |

  - 스토리 파일 안의 Component: 코드에 `<FaqItems />`(Accordion)와 `<ProjectPanels />`(Tabs)로 나오던 것을 스토리마다 펼쳐 적고 두 함수를 지웠다. 제어 예시의 render도 같이 펼쳤다. 코드는 길어졌지만 앱에서 그대로 쓸 수 있다.
  - Accordion: 폭 class `max-w-lg`를 Accordion에서 decorator로 옮겼다. 제어 예시는 render 안의 배치 `div`를 그대로 두고 코드만 따로 적었다.
  - Tabs: Tabs는 `value`나 `defaultValue` 하나가 타입에서 필수라 meta의 `defaultValue: "overview"`를 남겼다. 그래서 args를 받지 않는 모양·제어도 타입 검사를 통과한다. 코드에도 `defaultValue="overview"`가 보이는데, 실제로 꼭 적어야 하는 값이다. 모양은 Tabs 두 개를 비교하므로 3번으로 했고, `map` 대신 두 Tabs를 적었다(`aria-label`은 원래 화면과 같은 `프로젝트 보기(underline)`·`프로젝트 보기(box)`).
  - Menu: meta의 `children: null`은 Menu 타입이 `children`을 요구해서 둔 값이라 남겼다. render의 JSX children이 덮어써 코드에는 나오지 않는다.
  - 따로 적은 코드: 세 예시 모두 상태 코드가 주제다. Accordion·Tabs 제어의 `Badge`(지금 값 표시)는 확인용 출력이라 코드에서 뺐다(화면에는 있다). 밖의 버튼(`모두 펼치기`·`모두 접기`, `설정으로 가기`)은 주제라 남겼다. Menu 실행과 위치는 문서 설명이 「실행 결과를 화면에 보인다」라서 class 없는 `<output>`을 남겼고, 화면의 `pt-48` 배치 `div`는 뺐다. 이름은 Accordion 트리거·Button은 children, Tabs는 `TabList aria-label`, Menu 트리거는 Button children이다.
  - Controls: Accordion은 meta args(`defaultValue`, `multiple: false`)를 빼고 필요한 스토리 args로 옮겼다. `multiple`이 처음에 선택되어 있지 않아 argTypes에 기본값 `false`를 적었다. 비활성 항목·Do·Don't는 원래 render가 args를 받지 않아 meta의 `defaultValue: ["shipping"]`이 무시되고 있었다. 이제 args를 받지만 args를 주지 않아 화면은 그대로다(모두 접힘). Tabs·Menu의 args 예시는 Controls 탭이 새로 쓸모 있어졌다. 3번·4번 스토리 4개는 Controls 탭이 나오지 않는다.
  - Controls로 바꿔도 화면이 안 바뀌는 값: Accordion·Tabs의 `defaultValue`, Menu의 `defaultOpen`(처음 한 번만 읽는다). Code만 바뀐다. URL args로 Tabs 세로 box의 `shape`·`orientation`, 수동 활성화의 `activationMode`, Accordion 여러 항목 펼치기의 `multiple`을 바꾸니 Code와 화면이 함께 바뀌었다(`multiple: false`면 셋째 항목을 눌렀을 때 펼친 항목이 하나만 남는다). Menu `defaultOpen`은 Code에 `<Menu defaultOpen>`으로 나왔다.
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, 고치기 전후 빌드본): Docs Canvas 21개와 스토리 화면 21개(play가 끝난 뒤), 모두 42장이 픽셀까지 같다.
  - 코드 확인: 빌드본과 dev 모두 21개의 Code 탭과 "Show code"가 같고, 빌드본과 dev의 코드도 Component 이름까지 서로 같다. 고치기 전과 비교하면 Menu 기본을 뺀 20개의 코드가 바뀌었다. `FaqItems`·`ProjectPanels`·`React.Fragment`·`&quot;`·바깥 폭 class는 나오지 않는다. 따로 적은 3개는 적은 문자열 그대로 나온다.
  - 따로 적은 코드 확인: 빌드본 Code 탭에 나온 코드 3개를 임시 `.tsx`로 옮겨 문서 앱 typecheck(strict)를 통과했다. 임시 스토리로 렌더하니 Accordion 트리거 3개·버튼 2개, Tabs `tablist "프로젝트 보기"`·탭 3개·버튼, Menu 트리거 `정렬 바꾸기`의 접근 가능한 이름이 render와 같았다. 모두 펼치기→3개 펼침, 모두 접기→0개, 설정으로 가기→`설정` 탭 선택, 메뉴에서 이름순 실행→`마지막 실행: 이름순`으로 상태도 바뀌었다. 임시 파일은 지웠다.
  - play: 21개 모두 그대로 두었다(Menu `open`의 애니메이션 대기 포함). 구조를 바꾼 뒤에도 decorator `div`는 포커스를 받지 않아 Tab 한 번으로 첫 트리거·고른 탭에 들어간다. `pnpm turbo run typecheck test build smoke --affected`에서 문서 앱 테스트 340개가 통과했다(a11y 검사 포함).
  - 기존 문제(고치지 않음): 빌드본 Interactions 패널에서 Tabs 9개의 play가 `toHaveFocus` 오류를 낸다. 고치기 전 빌드본도 같다([티켓 11](11-keep-component-names.md) Comments에 적힌 것과 같다). 또 고친 뒤 빌드본을 부하가 큰 상태(load average 약 17)에서 한 번 열었을 때 Menu Don't의 play가 `data-highlighted` 단언에서 실패한 것이 보였다. 문서 앱 테스트에서는 통과했고, 같은 실패가 고치기 전에도 나는지는 확인 못 함. 이 티켓은 play를 바꾸지 않았다.
  - 새 Storybook 옵션은 쓰지 않았다(`source.type`·`source.code`·`source.language`·`controls.disable`은 티켓 02·05와 같다).
  - 판단 보류: Tabs 예시 코드의 `TabPanel className="pt-1 text-body-md"`. 감싸는 요소가 아니라 Component의 class라 기준 1·3번 대상이 아니어서 남겼다. 따로 적은 Tabs 제어 코드에서는 「뺄 것: class」대로 뺐다. 자동 코드에서도 빼려면 TabPanel 기본 스타일을 바꾸거나 화면이 달라지는 것을 받아들여야 한다.
  - 확인 못 함: dark Theme와 hover·포커스 상태의 픽셀(스토리 화면은 play 뒤 포커스 상태로 비교했다), 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기.
