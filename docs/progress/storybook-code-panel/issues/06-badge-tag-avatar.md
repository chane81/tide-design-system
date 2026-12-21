# 06. 예시 코드·Controls 점검: Badge·Tag·Avatar

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-06.md`다.

| 파일                                                  | story | args를 받지 않는 `render` |
| ----------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Badge.stories.tsx`  | 16    | 15                        |
| `apps/docs/src/stories/components/Tag.stories.tsx`    | 7     | 5                         |
| `apps/docs/src/stories/components/Avatar.stories.tsx` | 7     | 6                         |
| 합계                                                  | 30    | 26                        |

예상 작업량: 중간.

## 주의할 스토리

- Tag `Basic`·`Colors`·`Disabled`·`DoUserValues`: 파일 안의 함수 Component에서 상태를 쓴다. 자동 코드에 그 함수 이름만 남지 않게 한다. story 7개 모두 play가 있다.
- Badge는 비교 예시가 많다. 색·크기 조합을 줄이지 않는다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-12-21 Badge·Tag·Avatar 30개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | Component | 2번(args)                          | 3번(dynamic)                                                                                          | 4번(따로 적은 코드)            |
    | --------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------ |
    | Badge     | 기본                               | 상태(Role), 분류(색 계열), 채움 방식, faint, size, shape, 아이콘과 함께, 제목 옆에, Do 2개, Don't 5개 | 없음                           |
    | Tag       | 지우지 않는 태그, Don't(상태 표시) | 보이는 제목                                                                                           | 기본, 색 계열, 비활성 태그, Do |
    | Avatar    | 기본, Don't(onClick만 단다)        | fallback, size, fallback 색, 이름 옆에, Do(Button·IconButton으로 감싼다)                              | 없음                           |

  - Tag 상태 예시 4개: 파일 안의 `RemovableTags`·`PermissionTags`가 자동 코드에 이름만 남는다. 지우기는 앱이 목록에서 빼야 해서(비제어로 지우는 방법이 없다) 비제어 args 예시로 바꿀 수 없어 코드를 따로 적었다. 화면의 「되돌리기」 버튼은 다시 보기용이라 코드에서 뺐다. 이름은 `aria-label`이고 render와 같다. render와 play는 그대로다.
  - Tag 지우지 않는 태그·Don't: `{...args}` 뒤에 다시 적던 `aria-label`을 story `args`로 옮겼다. Don't의 Badge 안내 문단은 바른 예시라 Don't 코드에 섞이지 않게 decorator로 옮겼다. 보이는 제목은 바깥 `div`만 decorator로 옮기고 `h3`는 `aria-labelledby`의 대상이라 남겼다.
  - 남긴 바깥 요소: Badge faint·제목 옆에·Do(Role과 색 이름)·Don't(faint)·Don't(버튼처럼), Avatar 이름 옆에는 `ul`/`p`가 옆 글자를 담아 예시의 주제(글자 옆에 붙이기)라 render에 남겼다. `li`만 남기면 복사한 코드가 목록이 되지 않는다. 코드에는 class와 `{' '}`가 보인다.
  - Badge shape: 글자를 `{shape} {size}`에서 ``{`${shape} ${size}`}``로 바꿨다. 코드에 한 줄 글자로 나오게 하려는 것이다(Checkbox와 같다). 조합은 줄이지 않았다.
  - Controls: Badge meta의 `variant`·`size`·`shape`·`color`, Avatar meta의 `size`·`color`를 뺐다. 기본값이라 화면은 같고, Controls에서 처음에 선택되어 있지 않다. Badge `children`, Avatar `alt`·`src`, TagGroup `aria-label`은 필수이거나 모든 args 예시에 쓰여 meta에 남겼다. Badge 기본 코드는 `<Badge>완료</Badge>`가 됐다. dynamic·따로 적은 코드 스토리 25개는 Controls 탭이 나오지 않는다.
  - Controls를 바꿔 본 값(Storybook 채널로 args를 바꿨다, 빌드본): Badge `color`·`size`·`variant`·`shape`·`children`, Avatar `size`·`alt`, Avatar Don't `alt`, Tag 지우지 않는 태그·Don't `aria-label`. 모두 화면(DOM)과 Code가 함께 바뀐다. 값을 바꿔도 화면이 바뀌지 않는 prop은 이 세 파일에 없다.
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, play가 끝난 뒤, 고치기 전후 빌드본): 30개 중 29개가 픽셀까지 같다. Badge shape만 「pill md」 글자 둘레 66픽셀(12×8 범위)이 다르다. 글자 노드를 셋에서 하나로 합쳐 안티에일리어싱이 달라진 것으로 보고, 눈으로는 같다. DOM은 React Aria가 만든 id를 빼면 30개 모두 같다.
  - 코드 확인: 빌드본과 dev 모두 30개의 Code 탭과 "Show code"가 같고, 빌드본과 dev의 코드도 글자까지 같다(Component 이름 포함, `CheckIcon`·`HashIcon`·`Button`·`IconButton`). `&quot;`와 `React.Fragment`는 나오지 않는다. 따로 적은 4개는 적은 문자열 그대로 나온다.
  - 따로 적은 코드 확인: 빌드본 화면에 나온 코드 4개를 임시 `.tsx`로 옮겨 typecheck를 통과했다. dev에서 렌더하니 묶음·태그·지우기 버튼의 접근 가능한 이름이 render와 같았고(되돌리기 버튼만 없다), 지우기 버튼을 누르면 태그가 하나 줄었다. 비활성 「관리자」도 render처럼 비활성이다. 임시 파일은 지웠다.
  - 검사: `pnpm turbo run typecheck test build smoke --affected`(docs 스토리 테스트 340개 포함, Tag play 7개와 a11y 검사 통과), `pnpm lint`, `pnpm format:check` 통과. a11y 설정은 바꾸지 않았다(Avatar Don't만 원래대로 꺼져 있다).
  - 새 Storybook 옵션은 쓰지 않았다. `source.type`·`source.code`·`source.language`·`controls.disable`은 티켓 02·05와 같고, 설치본은 10.6.6이다.
  - 확인 못 함: dark Theme와 hover 상태의 픽셀, 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기.
  - 판단 보류: Avatar의 사진 예시 6개(기본·fallback·size·이름 옆에·Do·Don't)는 코드에 `src`가 수백 자의 SVG data URL로 나온다. 고치기 전 render 스토리는 `src={photoA}`로 보였다. 짧게 하려면 문서 앱에 정적 이미지 파일을 두어야 해서(`staticDirs`, 공용 설정) 이 티켓에서는 바꾸지 않았다. 그대로 둘지, 공용 설정을 바꾸는 티켓을 따로 만들지 정해야 한다.
