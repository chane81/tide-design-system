# 13. 「동작 뒤에 알리기」 예시가 스크린리더에서 읽히는지 확인하기

Status: ready-for-human
Type: task
Blocked by: 07

## 문제

Alert 「동작 뒤에 알리기」 예시는 `role="status"`·`role="alert"` Alert를 내용과 함께 새로 마운트한다. 스크린리더에 따라 내용과 함께 새로 생긴 `status` live region을 읽지 않을 수 있다. 같은 버튼을 다시 눌러도 상태가 같아 다시 알리지 않는다([티켓 07](07-feedback.md) Comments의 판단 보류).

## 범위

- 사람이 실제 스크린리더(macOS VoiceOver 등)로 성공·실패·같은 버튼 다시 누르기를 확인한다.
- 읽히지 않으면 예시와 Alert MDX의 권장 방식을 바꾼다(예: live region을 미리 두고 내용만 바꾸기). Component 동작을 바꿔야 하면 ADR을 먼저 쓴다.

## 완료 조건

- 확인 결과(스크린리더·브라우저·버전)를 Comments에 적는다.
- 필요하면 예시·MDX를 고치고 changeset을 더한다.
