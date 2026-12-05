# 기여 안내

Tide의 버전과 릴리스 규칙이다. 근거 문서는 맨 아래 [근거](#근거)에 있다.

## 한눈에

- **PR에는 changeset을 넣는다.** `packages/*`나 `apps/docs`를 바꿨으면 필수다. 릴리스가 필요 없으면 `pnpm changeset --empty`.
- **TDS(0.x)는 minor = breaking, patch = 그 밖의 모든 것.** `major`는 쓰지 않는다.
- **TDS와 Storybook(`@tide-design/docs`)을 한 changeset 파일에 섞지 않는다.**
- **릴리스는 Version PR을 머지하는 것이다.** 나머지는 workflow가 한다.
- **publish가 실패하면** 코드 원인이 아니면 workflow를 다시 돌리고, 코드 원인이면 patch로 다음 버전을 낸다.

## 버전 묶음

버전은 두 묶음으로 따로 오른다.

| 묶음      | 패키지                                                                     | 배포          | 버전                                        |
| --------- | -------------------------------------------------------------------------- | ------------- | ------------------------------------------- |
| TDS       | `@tide-design/foundation`, `@tide-design/icons`, `@tide-design/components` | npm           | 세 패키지가 언제나 같은 버전(`fixed`)       |
| Storybook | `@tide-design/docs`(`apps/docs`)                                           | 문서 사이트만 | 자기 changeset, 또는 TDS 릴리스를 따라 오름 |

## changeset

### 필요한가

| 바꾼 곳                                                 | changeset                        |
| ------------------------------------------------------- | -------------------------------- |
| 배포 패키지(`packages/*`), Storybook(`apps/docs`)       | **필수.** 없으면 CI가 실패한다   |
| 그중 릴리스가 필요 없는 변경(테스트, 빌드 설정만)       | `pnpm changeset --empty`         |
| 문서(`docs/`), smoke 앱(`apps/smoke-next`), 저장소 설정 | 없어도 된다. 남기고 싶으면 empty |

```sh
pnpm changeset          # 패키지와 변경 수준(patch / minor)을 고르고 요약을 쓴다
pnpm changeset --empty  # 바꿨지만 릴리스가 필요 없을 때
```

### 쓰는 법

- **요약은 한글로 쓴다.** CHANGELOG와 GitHub Release에 그대로 들어간다. 코드 식별자는 원문 그대로 backtick으로 감싼다.
- **요약 첫 줄은 사용자가 할 일이 보이게 쓴다.** breaking이면 바꿔야 할 코드(옛 이름 → 새 이름)를 적는다.
- **TDS는 실제로 바뀐 패키지만 고른다.** 세 패키지가 함께 오르고, 나머지는 CHANGELOG에 「변경 없음」으로 남는다.

### 섞지 않는다

- **TDS 패키지와 `@tide-design/docs`를 한 파일에 넣으면 CI가 실패한다.** 둘 다 올리려면 `pnpm changeset`을 두 번 실행해 파일을 나눈다.
- Component와 그 문서 페이지를 함께 만든 PR은 TDS changeset 하나로 통과한다. Storybook 버전도 올리려면 docs changeset을 따로 더한다.

## 어떤 버전을 고르나

### TDS (0.x)

0.x 동안은 **minor가 breaking**, **patch가 기능 추가와 수정**이다. caret 범위(`^0.2.0`)로 설치한 앱은 patch만 받으므로 breaking을 받지 않는다.

| 수준                | 언제                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **minor(breaking)** | [공개 계약](GLOSSARY.md)을 지우거나 이름·뜻을 바꿀 때<br>· `--tide-*` CSS 변수<br>· Utility class 이름<br>· 텍스트 스타일 이름<br>· Component export, props, props 값, 콜백 시그니처<br>· 아이콘 이름표(`packages/icons/icon-names.json`)의 키. 지우거나 이름을 바꾸면 `"@tide-design/icons": minor`가 없을 때 CI가 실패한다<br>· peer 범위 올리기(React, Tailwind 등) |
| **patch**           | 그 밖의 모든 것<br>· 새 Token, 새 Component, 새 props, 이름표에 키 더하기<br>· 버그 수정<br>· 시각 값 조정(Primitive hex, 그림자 alpha, duration 등). 이름과 뜻은 그대로라 breaking이 아니다. CHANGELOG에는 적는다<br>· 이름표의 원본 SVG만 고치기, 아이콘 원본 패키지를 올려 모양이 바뀌는 것                                                                         |
| ~~major~~           | **쓰지 않는다.** 0.x에서 1.0.0을 만들어 버리므로 CI가 막는다. 1.0을 언제 낼지는 따로 정한다.                                                                                                                                                                                                                                                                           |

### Storybook

문서 앱에는 사용자 코드가 기대는 공개 계약이 없으므로 「minor = breaking」을 쓰지 않는다. 첫 릴리스는 0.0.0에서 minor로 0.1.0이다.

| 수준      | 언제                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| minor     | 새 문서 페이지·기능(검색, 블록 등), 사이드바·페이지 구성 개편, Storybook 설정 변경 |
| patch     | 내용 수정, 오타, 예시 수정                                                         |
| ~~major~~ | 쓰지 않는다. CI가 막는다                                                           |

**TDS를 릴리스하면 Storybook도 오른다([ADR 0021](docs/decisions/0021-storybook-follows-tds-release.md)).**

- 쌓인 changeset에 TDS 릴리스가 있고 Storybook changeset이 없으면, Version PR에서 Storybook도 TDS와 같은 단계(minor면 minor, patch면 patch)로 오르고 CHANGELOG에 「TDS x.y.z 반영」이 남는다.
- Storybook changeset을 직접 쓰면 그 단계를 따른다.
- 이 자동 changeset은 Version PR에서만 생긴다. PR에 직접 넣지 않는다.

## 릴리스 흐름

```
changeset이 든 PR 머지 → Version PR 생성·갱신 → (릴리스할 때) Version PR 머지 → Release workflow → npm publish → 문서 사이트 배포
```

1. **Version PR이 생긴다.** changeset이 든 PR을 main에 머지하면 「chore: 릴리스 버전 올리기」 PR이 생기거나 갱신된다. 버전과 CHANGELOG 변경이 들어 있고, 언제나 하나다.

   | Version PR에 든 것 | 제목                                              |
   | ------------------ | ------------------------------------------------- |
   | TDS만              | `[TDS] Release 0.6.0`                             |
   | Storybook만        | `[Storybook] Release 0.1.0`                       |
   | 둘 다              | `[TDS] Release 0.6.0 · [Storybook] Release 0.2.0` |

   TDS가 오르면 Storybook도 따라 오르므로, TDS가 든 Version PR은 실제로는 「둘 다」 꼴이 된다.

2. **릴리스할 때 Version PR을 머지한다.** 단계 경계(0.1.0 … 0.5.0)는 이때 사람이 고른다.
3. **Release workflow(`.github/workflows/release.yml`)가 publish한다.** 전체 `typecheck test build smoke`를 다시 돌리고 npm에 publish한다(trusted publishing, provenance). tag는 패키지마다(`@tide-design/components@0.2.0` 등), GitHub Release는 `v0.2.0` 하나다.
4. **문서 사이트를 배포한다.** 아래 표대로 동작한다.

| 상황                                             | 문서 사이트(`tds.lakegreen.net`)                                                                                           |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| npm publish가 일어났다                           | Dokploy에 배포를 요청하고 끝날 때까지 기다린다. 실패하거나 15분을 넘기면 job이 실패한다. 실패해도 npm 릴리스는 그대로 둔다 |
| Storybook만 오른 Version PR                      | npm publish 없이 문서만 배포한다. 성공하면 tag `@tide-design/docs@0.1.0`을 만든다(GitHub Release 없음)                     |
| main에 아직 릴리스하지 않은 TDS changeset이 있다 | Storybook만으로는 배포하지 않는다                                                                                          |
| Release workflow 수동 실행(workflow_dispatch)    | 문서 배포만 다시 한다                                                                                                      |

- Dokploy는 그 시점의 main을 받아 `apps/docs/Dockerfile`로 빌드한다([ADR 0020](docs/decisions/0020-storybook-versioning-and-version-pr-title.md)).
- prerelease dist-tag(`next`, `canary`)는 v0에서 쓰지 않는다.

## publish가 실패하면

Version PR을 머지한 뒤 Release workflow가 실패하면 **원인이 코드인지부터 가른다.**

| 원인                                                                                     | 할 일                                                                                                                                 |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 코드가 아니다: 다시 돌리면 통과하는 실패, 네트워크·npm 레지스트리 오류, secret·권한 설정 | 같은 실행을 다시 돌린다(`gh run rerun <run-id> --failed` 또는 Actions의 「Re-run failed jobs」). 설정이 원인이면 고친 뒤 다시 돌린다. |
| 코드다: 다시 돌려도 같은 테스트·빌드가 실패한다                                          | 고치는 PR에 **patch** changeset을 넣는다. 머지하면 Version PR이 다시 생기고, 그것을 머지해 다음 patch 버전으로 배포한다.              |

- **이 PR에는 `pnpm changeset --empty`를 쓰지 않는다.** main에 empty changeset만 남으면 Release workflow가 할 일이 없다고 보고 publish를 건너뛴다.
- 배포하지 못한 버전은 건너뛴다. patch changeset 요약에 「0.6.0은 배포에 실패해 npm에 없다. 그 변경은 이 버전에 들어 있다.」처럼 적는다.
- workflow_dispatch는 문서 배포만 다시 하므로 publish를 다시 하는 데 쓰지 않는다.

## 근거

- [tide-v0 spec](docs/progress/tide-v0/spec.md) 「릴리스」 절
- [ADR 0007 「정정」](docs/decisions/0007-lucide-generated-icons-package.md)
- [ADR 0008](docs/decisions/0008-fixed-versions-and-oidc-direct-publish.md): 고정 버전과 OIDC 직접 publish
- [ADR 0020](docs/decisions/0020-storybook-versioning-and-version-pr-title.md): Storybook 버전과 Version PR 제목
- [ADR 0021](docs/decisions/0021-storybook-follows-tds-release.md): TDS 릴리스를 따라 오르는 Storybook 버전
