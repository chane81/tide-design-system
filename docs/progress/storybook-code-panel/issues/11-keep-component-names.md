# 11. 빌드본 예시 코드의 Component 이름 지키기

Status: resolved
Type: task
Blocked by: 02

## 문제

Storybook 빌드본의 자동 예시 코드에서 아이콘과 일부 Component 이름이 `<yq />`, `<U>`처럼 깨진다. dev에서는 제대로 나온다.

## 원인

- 자동 코드는 Component 이름을 `displayName`, docgen 정보, 함수 이름 순으로 찾는다(설치본 `@storybook/react` 10.6.6).
- 앞의 둘이 없으면 함수 이름을 쓰는데, 빌드할 때 함수 이름이 압축된다.

## 범위

2026-11-30 사용자 결정: 문서 앱 빌드에서만 함수 이름을 지킨다.

- `apps/docs/.storybook/main.ts`의 `build.rolldownOptions`에 `output: { keepNames: true }`를 더한다. 배포 패키지의 빌드 설정은 바꾸지 않는다.
- [티켓 02](02-review-component-stories.md)의 「확인」에 빌드본과 dev의 Component 이름 비교를 더한다.
- 03에서 멈춘 스토리는 이 변경을 머지한 뒤 그 티켓에서 고친다.

## Comments

- 2026-11-30 결과 (에이전트)
  - 옵션: 문서 앱이 쓰는 Vite 8.3.6과 rolldown 1.2.16의 타입에서 확인했다. `keepNames`의 기본값은 `false`다. context7에는 두 버전의 문서가 없어 rolldown은 1.2.19, Vite는 현재 문서를 봤다.
  - 합쳐진 설정: 실제 빌드에서 `viteFinal`에 들어올 때는 output이 없었다. 최종 output은 배열이 아니라 `{ keepNames: true, strictExecutionOrder: true }`였고, 뒤의 값은 Storybook이 넣는다. `onwarn`과 Storybook의 `external`은 남아 있고, 출력 파일 이름은 `assets/[name]-[hash]` 형식이다. `"use client"` 경고도 나오지 않는다.
  - 코드 비교(Chromium): 스토리 289개의 Code 탭을 설정 전 빌드본, 설정 후 빌드본, dev에서 뽑았다. 설정 전에는 25개가 dev와 달랐고, 모두 이름만 달랐다. 설정 후에는 289개가 모두 dev와 같다. Docs에 "Show code"가 있는 271개도 세 환경 모두 Code 탭과 같고, Combobox·Select와 아이콘 예시도 정상이다. 나머지 18개는 Docs에서 "Show code"를 확인할 수 없다. 이 중 Color·Motion·Shape·Stacking·Typography 문서의 Canvas는 `sourceState="none"`으로 버튼을 숨긴다.
  - 설정 전에 이름이 깨졌던 25개(설정 후 모두 정상):

    | Component  | 스토리                                                                               |
    | ---------- | ------------------------------------------------------------------------------------ |
    | Accordion  | 기본                                                                                 |
    | Button     | size, 아이콘, 로딩                                                                   |
    | Combobox   | 기본, size, 결과 없음, 묶음·비활성 옵션, Do(많은 옵션 찾기), Don't(옵션 몇 개)       |
    | IconButton | 기본, 채움 방식, Role, 앱 브랜드 색, size, 로딩, 링크로 렌더, 비활성, 누름 축소 끄기 |
    | Menu       | 기본                                                                                 |
    | Select     | 기본                                                                                 |
    | Tabs       | 기본                                                                                 |
    | Tag        | 지우지 않는 태그, Don't(상태 표시에 Tag를 쓴다)                                      |
    | Tooltip    | 기본                                                                                 |

  - 이름이 제대로 나와도 스토리 파일 안의 Component는 앱에서 쓸 수 없다. Accordion 기본의 `FaqItems`, Tabs 기본의 `ProjectPanels`, Button·IconButton 로딩의 `LoadingDemo`다. 각 묶음에서 처리한다.
  - 화면 비교(빌드본): 289개 중 287개의 처음 화면이 픽셀까지 같다. Popover 기본과 Don't는 16픽셀이 달랐다. 설정 전후 빌드본에서 8번씩 다시 찍으니 양쪽 모두 같은 두 화면이 번갈아 나왔다. 이 설정 때문이 아니다.
  - 콘솔: 새 오류와 경고는 없다. Tabs 9개의 play는 설정 전후 빌드본 모두에서 `toHaveFocus` 오류를 낸다. 설정 후에는 오류 이름만 `TL`에서 `JestExtendError`로 바뀐다. dev에서는 나지 않고 문서 앱 테스트도 통과한다. 원인은 조사하지 않았고 고치지 않았다.
  - 크기(바이트):

    | 항목                            | 설정 전    | 설정 후    | 차이   |
    | ------------------------------- | ---------- | ---------- | ------ |
    | 빌드본 전체, 압축 전            | 11,719,690 | 12,390,418 | +5.72% |
    | 빌드본 전체, gzip               | 3,242,319  | 3,338,356  | +2.96% |
    | 빌드본 JS, 압축 전              | 11,085,640 | 11,756,368 | +6.05% |
    | 빌드본 JS, gzip                 | 2,817,951  | 2,913,992  | +3.41% |
    | 문서 첫 화면에서 받는 JS, gzip  | 1,915,005  | 1,965,728  | +2.65% |
    | Combobox Docs에서 받는 JS, gzip | 2,149,741  | 2,226,445  | +3.57% |

    빌드본 gzip은 파일마다 압축해 더한 값이다. 받는 JS는 사이드바를 포함한 화면을 캐시 없이 열고 8초 동안 받은 값이다. 파일 수는 전후가 같다(29개, 59개).

  - 확인 못 함: Chromium 밖의 브라우저, 실제 배포 서버(nginx)의 전송 크기, 로딩 시간, 처음 화면 이후의 동작을 전후로 비교하기, Tabs play 오류의 원인.
