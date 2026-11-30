# 07. Input `type`에서 `number` 빼기

Status: resolved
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

- 2026-11-30 사용자 결정: Input `type`에서 `number`를 타입으로 막는다. 숫자 입력은 NumberFormatInput만 쓴다.
- 2026-11-30 (에이전트)
  - `@types/react` 19.3.0의 `HTMLInputTypeAttribute`는 끝에 `(string & {})`가 있어 `Exclude<…, "number">`만으로는 `"number"`가 계속 통과한다. 이름 있는 type만 남긴 뒤 `number`를 뺐다(`Input.tsx`의 `NamedInputType`). 그래서 임의 문자열 type도 함께 막힌다.
  - `type`이 Tide가 타입을 바꾼 prop이 되어 `InputOwnProps`로 옮기고 JSDoc 목록에 더했다(ADR 0031).
  - 타입 테스트: `Input.test.tsx`의 `@ts-expect-error`. 저장소 안 사용처는 docs Input 스토리 하나였고 `NumberFormatInput`으로 바꿨다. smoke 앱·다른 Component에는 `type="number"`나 `InputProps` 확장이 없다(`Combobox`·`Select` 테스트는 `size`만 넘긴다).
  - changeset: components minor(0.x), 깨지는 변경으로 적었다.
