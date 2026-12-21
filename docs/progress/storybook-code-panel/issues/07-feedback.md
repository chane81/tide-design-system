# 07. 예시 코드·Controls 점검: 상태 알림과 로딩

Status: resolved
Type: task
Blocked by: 02

## 범위

[티켓 02](02-review-component-stories.md)의 「기준」대로 아래 파일을 고친다. 「묶음 작업 규칙」도 따른다. changeset은 `.changeset/storybook-example-code-07.md`다.

| 파일                                                    | story | args를 받지 않는 `render` |
| ------------------------------------------------------- | ----- | ------------------------- |
| `apps/docs/src/stories/components/Alert.stories.tsx`    | 11    | 10                        |
| `apps/docs/src/stories/components/Progress.stories.tsx` | 6     | 5                         |
| `apps/docs/src/stories/components/Spinner.stories.tsx`  | 8     | 6                         |
| `apps/docs/src/stories/components/Skeleton.stories.tsx` | 6     | 5                         |
| 합계                                                    | 31    | 26                        |

예상 작업량: 중간.

## 주의할 스토리

- Alert `Dismissible`·`LiveRegion`: 상태를 쓴다. 특히 `LiveRegion`은 알림이 나타나는 때를 정하는 코드를 확인한다.
- Skeleton·Progress·Spinner는 움직인다. 픽셀을 비교할 때 애니메이션을 멈춘다.
- 위에 적지 않은 스토리도 파일을 열어 모두 확인한다.

## Comments

- 2026-12-21 Alert·Progress·Spinner·Skeleton 31개 (에이전트)
  - 처리 방식(번호는 티켓 02의 기준):

    | Component | 2번(args)                            | 3번(dynamic)                                                          | 4번(따로 적은 코드)    |
    | --------- | ------------------------------------ | --------------------------------------------------------------------- | ---------------------- |
    | Alert     | 기본, Do(상태를 텍스트로), Don't 2개 | 상태, 일반 알림, 제목만·본문만, 목록과 링크, Do(링크는 같은 Role로)   | 닫기, 동작 뒤에 알리기 |
    | Progress  | 기본                                 | 보이는 라벨과 값, size, color, Do, Don't                              | 없음                   |
    | Spinner   | 기본, 이름 바꾸기                    | size, 보이는 텍스트를 이름으로, 글자색 따르기, 버튼 안에서, Do, Don't | 없음                   |
    | Skeleton  | 기본, Don't                          | variant, circle size, 글 여러 줄, Do                                  | 없음                   |

  - 감싸는 요소: 바깥 배치용 `div`와 Alert의 `className="max-w-lg"`는 decorator로 옮겼다. 파일마다 `wrapIn(className)` decorator를 스토리 파일 안에 두었다(`inField`는 쓰지 않는다). 남긴 것: Skeleton 글 여러 줄의 `div`(부모의 `text-body-md`가 줄 높이를 정하는 것이 주제다), Skeleton Do의 `section`(`aria-busy`)과 Spinner Do의 `section`(`aria-labelledby`·제목)은 의미가 있는 요소라 class와 함께 남겼다. 안쪽 배치용 `div`·`span`(Progress 라벨 줄, Spinner size 항목, Skeleton circle size 두 줄)도 그대로다.
  - 목록과 링크, Do(링크는 같은 Role로)는 Alert 하나뿐이지만 children이 목록·Link JSX라 args 대신 3번으로 했다. children의 Control은 text다.
  - 따로 적은 코드: 닫기와 동작 뒤에 알리기는 상태가 주제다. 파일 맨 위 `DismissibleExample`·`LiveRegionExample` 함수를 이름 있는 render 함수로 옮겼다(코드에 스토리 객체와 함수 이름만 보이던 것). 동작 뒤에 알리기는 알림이 나타나는 때를 정하는 `result` 상태와 `{result === "saved" && <Alert role="status" … />}`·`{result === "failed" && <Alert role="alert" …>}` 조건부 렌더를 코드에 남기고, 버튼을 감싸는 배치용 `div`만 뺐다. 버튼 글자(「저장 성공 흉내」)는 화면과 같게 두었다. Alert와 Button은 이름이 글자·`closeLabel`로 정해져 Field를 더하지 않았다.
  - Controls: 공통 args를 빼서 Alert의 `color`, Progress의 `max`·`size`·`color`, Spinner의 `size`, Skeleton의 `variant`가 처음에 선택되어 있지 않다(화면은 기본값 그대로). 그래서 기본 예시 코드에서 `color="info"`, `size="md"`, `variant="text"`, `max={100}`처럼 기본값과 같은 prop이 빠졌다. Alert의 `title`·`children`은 기본 스토리 args로 옮겼다. Progress의 `value`·`aria-label`은 필수 props라 meta에 남겼다(빼면 render만 쓰는 스토리에도 args를 적어야 해서 typecheck가 실패한다). Alert 제목만·본문만에 남아 있던 쓰이지 않는 args(`children: "…1231"`)를 지웠다. 이 값은 고치기 전 Code에 그대로 보였다.
  - Controls 탭은 args 예시 9개(Alert 4, Progress 1, Spinner 2, Skeleton 2)에만 나온다. 이 9개에서 Storybook 채널로 args를 바꾸니 Code와 화면이 함께 바뀌었다(`color`·`title`·`children`·`role`·`value`·`size`·`variant`·`className`·`aria-label`). Alert `role`은 화면 모양이 같고 DOM의 `role`만 바뀐다. 처음 한 번만 읽어 화면이 안 바뀌는 prop(`defaultValue` 등)은 네 Component에 없다.
  - 화면 비교(Chromium 1400×1000, light, 움직임 줄이기, 애니메이션 멈춤 CSS, 고치기 전후 빌드본): 31개 모두 픽셀이 같다.
  - 코드 확인: 빌드본과 dev 모두 31개의 Code 탭과 "Show code"가 같고, 빌드본과 dev의 코드도 31개 모두 글자까지 같다(Component 이름 포함). 고치기 전에는 args를 받지 않는 render 26개가 스토리 객체를 그대로 보였다. 고친 뒤 31개 모두 코드가 바뀌었다. `&quot;`와 `React.Fragment`는 나오지 않는다. 목록과 링크의 공백은 `{' '}`로 나온다.
  - 따로 적은 코드 확인: 빌드본 화면에 나온 코드 2개를 임시 `.tsx`로 옮겨 docs typecheck를 통과했다. 같은 코드를 dev에서 렌더하니 닫기 버튼 이름이 「새 기능 알림 닫기」이고, 닫으면 「다시 보이기」 버튼, 누르면 Alert가 다시 나왔다. 동작 뒤에 알리기는 처음에 버튼 2개뿐이고, 성공을 누르면 `status`(「저장했습니다」), 실패를 누르면 `alert`만 하나 나왔다. 스토리 render도 같은 결과다. 임시 파일은 지웠다.
  - 검사: `pnpm turbo run typecheck test build smoke --affected`(docs 스토리 테스트 340개, 네 파일 31개 포함, a11y 포함), `pnpm lint`, `pnpm format:check`가 통과했다. 네 파일에는 play 테스트가 없고 a11y 설정은 바꾸지 않았다.
  - 새 Storybook 옵션은 쓰지 않았다. `source.type`·`source.code`·`source.language`·`controls.disable`은 티켓 02·05와 같다(설치본 10.6.6).
  - 확인 못 함: dark Theme와 hover·포커스 상태의 픽셀, 애니메이션이 도는 중의 화면, 실제 스크린리더, Chromium 밖의 브라우저, 복사한 코드를 별도 앱에서 실행하기.
  - 판단 보류:
    - 동작 뒤에 알리기는 `role="status"`·`role="alert"`가 든 Alert를 내용과 함께 새로 마운트한다. `alert`는 대체로 바로 읽히지만, `status`는 스크린리더에 따라 내용과 함께 새로 생긴 live region을 읽지 않을 수 있다. 같은 버튼을 다시 눌러도 상태가 같아 다시 알리지 않는다. 예시·MDX의 권장 방식을 바꿀지는 실제 스크린리더 확인 뒤 정한다(이 티켓에서는 render와 같은 코드를 보였다).
    - Skeleton 글 여러 줄과 Spinner·Skeleton Do의 감싸는 요소는 주제라서 남겼다. 기준 3번(바깥 배치 요소는 decorator)과 다르게 볼 수 있다.
