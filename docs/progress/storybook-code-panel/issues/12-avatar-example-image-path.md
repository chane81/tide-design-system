# 12. Avatar 예시 코드의 사진 주소를 짧게 하기

Status: ready-for-agent
Type: task
Blocked by: 06

## 문제

Avatar 사진 예시 6개(기본·fallback·size·이름 옆에·Do·Don't)의 Code 탭에 `src`가 수백 자짜리 SVG data URL로 나온다. 따라 쓸 코드로 읽기 어렵다([티켓 06](06-badge-tag-avatar.md) Comments의 판단 보류).

## 범위

- 예시 사진을 문서 앱의 정적 파일로 두고(`staticDirs` 등, 설치된 Storybook 버전 문서로 확인) 예시 코드에 `src="/…/a.svg"`처럼 짧은 경로가 나오게 한다.
- 빌드본(하위 경로 배포 포함)과 dev에서 사진이 보이는지 확인한다.
- 공용 설정을 바꾸므로 다른 스토리에 영향이 없는지 docs 테스트로 확인한다.

## 완료 조건

- 6개 예시의 Code 탭과 "Show code"에 data URL이 나오지 않는다.
- 고치기 전후 화면이 같다.

## Comments

- 2026-12-22 사용자 결정: 티켓 06은 그대로 머지하고 이 티켓에서 다룬다.
