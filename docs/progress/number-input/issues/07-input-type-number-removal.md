# 07. Input `type`에서 `number` 빼기

Status: claimed
Type: task
Blocked by: 04

## 문제

숫자 입력은 `NumberFormatInput`만 맡기로 했다(사용자 결정 2026-11-30). `<Input type="number">`가 타입으로 막혀야 두 길이 섞이지 않는다.

## 범위

- `InputProps`의 `type`에서 `"number"`를 뺀다. JSDoc에 「숫자는 `NumberFormatInput`」.
- `type="number"`가 타입 오류인지 테스트로 고정한다.
- 저장소 안 `<Input type="number">`를 `NumberFormatInput`으로 바꾼다.
- changeset(components minor)에 breaking 성격을 적는다.

## Comments
