# 03. 예시 코드·Controls 점검: 버튼·링크·아이콘

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-03.md`다.

| 파일                                                      | story | args를 받지 않는 `render` |
| --------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Button.stories.tsx`     | 15    | 4                         |
| `apps/docs/src/stories/components/IconButton.stories.tsx` | 13    | 3                         |
| `apps/docs/src/stories/components/Link.stories.tsx`       | 8     | 1                         |
| `apps/docs/src/stories/foundations/Icons.stories.tsx`     | 5     | 5                         |
| 합계                                                      | 41    | 13                        |

Icons의 수에는 `Search`가 들어 있지 않다. 예상 작업량: 중간.

## 주의할 스토리

- Button·IconButton `Loading`: 상태를 쓴다. 기준 4번으로 할지 먼저 판단한다.
- Button·IconButton·Link에는 args를 받는 render가 많다(9·6·5곳). 감싸는 요소와 `{...args}` 뒤의 중복 prop을 확인한다.
- Icons: `Search`는 고치지 않는다. meta에 `component`가 없으므로 args 예시보다 기준 3번을 먼저 검토한다. 안쪽 배치용 요소는 그대로 둔다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-12-21 Button·IconButton·Link·아이콘 41개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | 파일       | 2번(args)                                                                    | 3번(dynamic)                                                                      | 4번(따로 적은 코드) |
    | ---------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------- |
    | Button     | 기본, 다른 아이콘, 누름 축소 끄기, Do(위험한 동작), Don't(아이콘만)          | 채움 방식, Role, 앱 브랜드 색, size, 아이콘, 비활성, 링크로 렌더, Do·Don't(solid) | 로딩                |
    | IconButton | 기본, 다른 아이콘, 링크로 렌더, 누름 축소 끄기, Don't(아이콘 모양), Do(동작) | 채움 방식, Role, 앱 브랜드 색, size, 비활성, Do(툴바)                             | 로딩                |
    | Link       | 기본, Next Link로 렌더, 새 탭으로 열기, Do, Don't(여기), Don't(동작)         | 색, 글자 크기 따르기                                                              | —                   |
    | 아이콘     | —                                                                            | 크기, 선 두께, 장식용, 이름 있는 아이콘, 아이콘만 있는 버튼                       | —                   |

  - `{...args}` 뒤의 중복 prop: args를 받던 render 20곳(Button 9, IconButton 6, Link 5)은 모두 args를 받지 않게 바꿨다. 비교 예시는 값을 render에 바로 적고(3번), Component 하나만 그리는 예시는 args로 옮겼다(2번). 그래서 `{...args}`는 파일에 남지 않는다.
  - 로딩: 앞의 버튼은 `loading`을 고정하고 마지막 버튼은 눌렀을 때 상태로 켠다. 상태 코드가 주제라 기준 4번으로 코드를 따로 적었다. 스토리 파일 안의 `LoadingDemo`는 render 안으로 옮겨 지웠다([티켓 11](11-keep-component-names.md)에 적힌 「앱에서 쓸 수 없는 이름」). 이름은 Button은 children, IconButton은 `aria-label`이다. 화면과 같게 버튼 셋·둘을 모두 넣었다.
  - 앱 브랜드 색: 문서에서만 넣는 `<style>`을 decorator로 옮겨 코드에 나오지 않는다. `RoleRegistry`·`tide-color build` 안내는 MDX 본문에 그대로 있다.
  - Link 문장 예시(기본·Do·Don't 3개): 링크 앞뒤 문장을 decorator의 `<p>` 안에 두고 `<Story />`를 문장 가운데에 넣었다. 화면은 같고 코드에는 `Link`만 나온다. 글자 크기 따르기는 `<p>`의 글자 class가 주제라 3번으로 두고 `<p>`를 남겼다.
  - 아이콘: meta에 `component`가 없어 모두 3번이다. 크기·선 두께의 바깥 `div`는 decorator로 옮기고, 안쪽 배치용 `div`·`span`과 inline style은 그대로 둔다. 이름 있는 아이콘의 `<p>`는 아이콘이 뜻을 전하는 문장이라 render에 남겼다. 그래서 이 예시 코드에는 `<p style={{…}}>`가 보인다.
  - Link 색: children을 템플릿 문자열로 바꿔 글자 노드를 하나로 합치면 밑줄 한 줄(y=36)의 픽셀 6개가 달라졌다. 글자 노드가 나뉜 원래 `{color} 링크`로도 코드가 `neutral 링크`로 나와 원래대로 두었다.
  - Controls:
    - Button: meta의 `children`·`variant`·`color`·`size`를 빼고 `children`은 필요한 스토리 args로 옮겼다. `variant`·`color`·`size`는 처음에 선택되어 있지 않다(화면은 기본값).
    - IconButton: `variant`·`color`·`size`를 뺐다. `aria-label`·`children`은 필수 props라 meta에 남겼다. 빼면 render만 쓰는 스토리에도 args를 적어야 타입이 맞는다.
    - Link: meta의 `href`·`children`·`color`를 빼고 스토리 args로 옮겼다. 이전에는 meta의 `href`가 Next Link로 렌더 예시의 `render={<a href="#docs" />}`를 덮어 링크가 `#install`로 갔다. 이제 `#docs`로 간다(DOM이 바뀐 유일한 스토리, 픽셀은 같다).
    - Props 표: args로 추론되던 `children` 행이 argTypes로 옮겨 타입이 `string`에서 `ReactNode`로 바뀌고 표 끝으로 갔다(Button·Link). Link의 `href` 행은 args가 없으면 사라져 argTypes에 직접 적었다(표 끝, 타입 `string`). 다른 행은 같다.
    - Controls 탭은 3번·4번 스토리 24개에서 숨는다. 2번 17개는 Controls가 보인다. 그중 Button 기본·누름 축소 끄기, IconButton 기본, Link 기본·새 탭에서 `children`·`disabled`·`loading`·`aria-label`을 Storybook 채널로 바꾸니 화면과 Code가 함께 바뀌었다(빌드본). 값을 바꿔도 화면이 안 바뀌는 prop은 없다(`defaultValue`류를 쓰지 않는다).
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, 고치기 전후 빌드본): 41개 중 39개가 픽셀까지 같다. 다른 2개는 다시 찍어 확인했다. 아이콘 크기는 전후 세 번씩 모두 같았다(처음 한 번은 화면이 늦게 떠서 다시 찍었다). Button 로딩은 Spinner 때문에 같은 빌드에서도 찍을 때마다 달라지고, 전후에 같은 화면이 함께 나온다. DOM은 Next Link로 렌더만 다르다(위 `href`). Docs 본문 글자는 네 문서 모두 같다.
  - 코드 확인: 빌드본과 dev 모두 41개의 Code 탭과 "Show code"가 같고, 빌드본과 dev의 코드도 서로 같다(Component 이름 포함). `&quot;`와 `React.Fragment`는 나오지 않는다. 따로 적은 2개는 적은 문자열 그대로 나온다.
  - 따로 적은 코드 확인: 빌드본 화면에 나온 코드 2개를 임시 `.tsx`로 옮겨 문서 앱 typecheck를 통과했다. 임시 스토리로 렌더하니 버튼 이름이 render와 같았고(`저장`, `추가`, `설정`, `새로 고침`), 누르면 `저장하는 중`·`로딩 중`으로 바뀌고 2초 뒤 돌아왔다. 임시 파일은 지웠다.
  - 새 Storybook 옵션은 쓰지 않았다. `source.type`·`source.code`·`source.language`·`controls.disable`은 시범과 같다. 설치본 10.6.6에서 render가 args를 받지 않으면 `dynamic`을 주지 않는 한 스토리 원문이 나오는 것을 확인했다.
  - play 테스트는 네 파일에 없다. a11y 설정은 바꾸지 않았다. 원래 검사를 끈 Button Don't(아이콘만)만 그대로 꺼져 있다.
  - 확인 못 함: dark Theme와 hover·포커스 상태의 픽셀, Controls 입력칸을 직접 조작하기(채널로 대신했다), 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기.
  - 판단 보류: 아이콘 크기·선 두께·이름 있는 아이콘의 코드에는 inline style이 남는다. 티켓대로 안쪽 배치 요소는 두었는데, 문서 앱 전용 배치라 따라 쓸 코드로는 군더더기다. class로 바꿀지, 예시 코드에서 뺄지 정해 주세요.
- 2026-12-22 사용자 결정: 아이콘 예시 코드에서 문서용 inline style을 뺀다 (에이전트)
  - 최신 main(`b548379`, 묶음 04·06~10 머지 뒤)으로 rebase했다. 충돌은 없었다.
  - 크기·선 두께: inline style은 아이콘마다 붙는 칸(`div`·`span`)에 있어 decorator로 옮길 수 없다. 그래서 기준 4번처럼 코드를 따로 적었다. 코드에는 아이콘만 남기고(`PlusIcon size` 4개, `SearchIcon`과 `strokeWidth={2}`), 크기 글자와 설명 글자는 확인용이라 뺐다. render는 그대로라 화면에는 칸과 글자가 남는다.
  - 이름 있는 아이콘: `<p style>`을 decorator로 옮기고 render를 Fragment로 두었다(기준 3번 유지). 코드에는 `<CircleCheckIcon aria-label="완료" />`와 `배포 작업`만 나온다. DOM은 고치기 전과 같다.
  - 확인(Chromium, rebase 뒤 고치기 전후 빌드본): 아이콘 5개 모두 픽셀과 DOM이 같다. Code 탭과 "Show code"가 같고, 빌드본과 dev의 코드도 같다. 따로 적은 2개는 적은 문자열 그대로 나온다. 화면에 나온 코드를 임시 `.tsx`로 옮겨 typecheck를 통과했고, 임시 파일은 지웠다. 이 두 예시에는 이름이 필요한 요소가 없다(장식용 아이콘).
  - Button·IconButton·Link 스토리는 이번에 바꾸지 않았다.
