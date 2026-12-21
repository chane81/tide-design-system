# 08. 예시 코드·Controls 점검: 배치·표·이동

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-08.md`다.

| 파일                                                          | story | args를 받지 않는 `render` |
| ------------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Card.stories.tsx`           | 6     | 5                         |
| `apps/docs/src/stories/components/Separator.stories.tsx`      | 6     | 5                         |
| `apps/docs/src/stories/components/Table.stories.tsx`          | 6     | 5                         |
| `apps/docs/src/stories/components/VisuallyHidden.stories.tsx` | 4     | 4                         |
| `apps/docs/src/stories/components/Breadcrumb.stories.tsx`     | 5     | 4                         |
| `apps/docs/src/stories/components/Pagination.stories.tsx`     | 5     | 5                         |
| 합계                                                          | 32    | 28                        |

예상 작업량: 중간.

## 주의할 스토리

- Pagination `WithState`: 상태를 쓴다.
- Card·Table·Breadcrumb·Pagination은 하위 Component의 조합이 사용법이다. 조합을 줄이거나 decorator로 옮기지 않는다.
- Separator·VisuallyHidden은 주변 내용이 있어야 쓰임이 보인다. 배치용 요소인지 예시의 내용인지 먼저 구분한다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-12-21 Card·Separator·Table·VisuallyHidden·Breadcrumb·Pagination 32개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | Component      | 2번(args) | 3번(dynamic)                                     | 4번(따로 적은 코드)  |
    | -------------- | --------- | ------------------------------------------------ | -------------------- |
    | Card           | 기본      | article로, 목록 항목으로, 구역 나누기, Do, Don't | —                    |
    | Separator      | 기본      | 가로로 나누기, 세로로 나누기, 장식용, Do, Don't  | —                    |
    | Table          | —         | 6개 모두                                         | —                    |
    | VisuallyHidden | —         | 4개 모두                                         | —                    |
    | Breadcrumb     | —         | 5개 모두                                         | —                    |
    | Pagination     | —         | 기본, 첫 페이지, Do, Don't                       | 상태로 페이지 바꾸기 |

  - 조합: Card·Table·Breadcrumb·Pagination의 하위 Component 조합은 줄이지 않고 render에 그대로 두었다. 바깥 배치용 `div`(Card Do의 grid, Separator 장식용의 세로 쌓기, Breadcrumb 좁은 폭의 `max-w-64`와 Do의 세로 쌓기)만 decorator로 옮겼다. 컴포넌트 자신의 `className`(`max-w-sm` 등)은 예시의 일부라 두었다.
  - Table 기본·Breadcrumb 기본: `render(args)`였지만 Table·Breadcrumb에 보여 줄 props가 없고 조합이 주제라 3번으로 했다. 코드는 전과 같고 Controls 탭만 숨겨졌다.
  - Separator: 주변 `<p>`·`<span>`은 쓰임을 보이는 예시 내용이라 남겼다. 이름 없는 감싸는 `div`는 meta decorator(`w-80`) 안에서 하는 일이 없어 Fragment로 바꿨다. 세로로 나누기의 flex 줄은 남겼다. 세로 Separator는 `self-stretch`라 flex 줄 높이로만 보이므로 사용법의 일부다.
  - VisuallyHidden: 스토리 파일 안의 `CloseIcon`을 `@tide-design/icons`의 `XIcon`으로 바꿨다. 코드에 앱이 쓸 수 없는 이름이 나오지 않게 하려는 것이다. 링크 문맥 예시에서 링크가 가리키는 `<p id="notice">`는 예시가 아닌 받침이라 decorator로 옮겼다.
  - Pagination: 기본·첫 페이지·Do는 스토리 파일 안의 `LinkPages` Component로 그려 자동 코드에 `<LinkPages current={7} total={20} />`만 나왔다. 번호 계산(`pageRange`)이 주제가 아니므로 계산 결과를 JSX로 풀어 적고 `LinkPages`·`pageRange`를 지웠다(MDX에 「어떤 번호를 보일지는 앱이 정합니다」가 있다). 끝에서 `disabled`인 링크의 `href`(`#page=0`, `#page=6`)는 DOM이 같도록 전 값을 그대로 두었다. 상태로 페이지 바꾸기는 상태 코드가 주제라 코드를 따로 적었다. render에 배치 요소가 없어 render와 같다.
  - Controls: 공통 args를 뺐다. Card의 `children`은 기본 args로 옮겼고, Separator의 `orientation`·`decorative`는 기본값이라 지웠다. 그래서 Separator 기본에서 두 값이 처음에 선택되어 있지 않고 코드는 `<Separator />`다(화면은 같다). 3번·4번 스토리 30개는 Controls 탭이 나오지 않는다. Card 기본의 `children`, Separator 기본의 `orientation`·`decorative`는 채널로 args를 바꿔 화면과 Code가 함께 바뀌는 것을 확인했다. 값을 바꿔도 화면이 안 바뀌는 prop은 없다. Separator 기본에서 `orientation`을 `vertical`로 바꾸면 flex 줄이 없어 선이 보이지 않는 것은 전과 같다.
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, 고치기 전후 빌드본): 32개 중 29개가 픽셀까지 같다. 다른 3개는 `XIcon`으로 바꾼 VisuallyHidden 아이콘 버튼 예시(37픽셀)다. 확대해 보니 크기·끝점·두께가 같고 대각선 가장자리의 안티에일리어싱 회색만 다르다. DOM은 decorator로 옮기거나 감싸는 `div`를 뺀 Card 기본·Separator 3개와 아이콘 3개만 다르다.
  - 코드 확인: 빌드본과 dev 모두 32개의 Code 탭과 "Show code"가 같고, 빌드본과 dev의 코드도 서로 같다(Component 이름 포함). `&quot;`, `React.Fragment`, 스토리 객체(`name:`·`render:`)는 나오지 않는다. 따로 적은 코드는 적은 문자열 그대로 나온다.
  - 자동 코드의 남은 점: 앞 공백이 있는 글자는 `{' '}- 공지사항`(VisuallyHidden 링크 문맥), `{' '}/`(Breadcrumb Don't)처럼 나온다. JSX로는 같은 뜻이다. Fragment 예시(Card Do, Separator 4개, Breadcrumb Do)는 코드가 `<>`로 감싸진다.
  - 따로 적은 코드 확인: 화면에 나온 코드를 임시 `.tsx`로 옮겨 문서 앱 typecheck를 통과했다. 같은 파일을 dev에서 렌더하니 탐색 영역 이름 「댓글 페이지」, 이전/다음 「이전 페이지」·「다음 페이지」, 번호 1~5가 나오고, 다음·1을 누르면 `aria-current`와 이전의 `disabled`가 바뀌었다. 임시 파일은 지웠다.
  - 검사: `pnpm turbo run typecheck test build smoke --affected`(문서 앱 스토리 테스트 340개 포함), `pnpm lint`, `pnpm format:check` 통과. 여섯 파일에는 play 테스트가 없고, a11y 설정은 바꾸지 않았다(VisuallyHidden Don't만 원래대로 꺼져 있다).
  - 확인 못 함: dark Theme와 hover·포커스 상태의 픽셀, 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기.
  - 판단 보류: 없음. 다만 VisuallyHidden 아이콘을 `XIcon`으로 바꾼 것(안티에일리어싱만 다름)과 Pagination 끝 링크의 `href="#page=0"`을 그대로 둔 것은 사용자가 다르게 정할 수 있다.
