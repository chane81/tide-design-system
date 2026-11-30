# 11. NumberFormatInput onValueChange를 객체 하나로 바꾸기

Status: resolved
Type: task
Blocked by: 04, 05

## 문제

`onValueChange(value, formattedValue, digits)`에서 `digits`만 쓰려면 `(_value, _formattedValue, digits) => …`처럼 안 쓰는 앞 인자를 적어야 한다.

## 범위

- `onValueChange`가 `{ value, formattedValue, digits }` 객체 하나를 받게 한다. 값의 뜻, 부르는 시점, 제어 `value` 처리는 그대로 둔다.
- 이전 형태는 함께 지원하지 않고, 새 공개 타입도 만들지 않는다. 다른 Component의 `onValueChange`는 바꾸지 않는다.
- 테스트, 스토리(render와 따로 적은 코드), MDX, GLOSSARY, ADR 0042를 고친다. smoke 템플릿은 이 콜백을 쓰지 않아 고칠 것이 없다.
- components minor(깨지는 변경)와 docs patch changeset을 추가한다.

## 완료 조건

- 숫자 모드와 패턴 모드에서 콜백이 객체 하나만 받는다.
- 인자가 두 개 이상인 이전 처리기와 `onValueChange={setAmount}`가 타입 오류다.

## Comments

- 2026-11-30 사용자 결정. 구현 (에이전트)
  - 처리기를 따로 선언할 때는 `NumberFormatInputProps["onValueChange"]`를 쓸 수 있다(타입 테스트로 고정).
  - 이전 처리기를 임시 파일에서 타입 검사한 결과(파일은 지웠다):

    | 이전 처리기                                                                                                                                                                                  | 결과      |
    | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
    | 인자가 두 개나 세 개, `setAmount`(`number \| null` 상태), `(value) => setAmount(value)`, `(value: number \| null) => …`, `value`를 쓰는 산술식                                               | 타입 오류 |
    | `console.log(value)`, `String(value)`, `` `${value}` ``, `Number(value)`, `JSON.stringify(value)`, `value === null`, `if (value)`에 해당하는 조건식, `unknown` 상태 setter, `(...args) => …` | 오류 없음 |

  - 오류가 나지 않는 처리기는 객체를 받으므로 조용히 다르게 동작한다. changeset에 주의점을 적었다.
  - 화면 확인(Chromium, 빌드본): 13개 스토리의 처음 화면은 고치기 전과 픽셀이 같다. 코드는 값 받기·앞자리 0을 지키는 digits·카드번호와 digits만 바뀌었고, 13개 모두 Code 탭과 "Show code"가 같다. 바뀐 세 예시에서 값을 치고 비우면 화면의 값도 바뀐다.
  - 따로 적은 코드 4개는 Code 탭과 "Show code"에 적은 그대로 나온다. 화면에 나온 코드를 임시 `.tsx`로 옮겨 strict 타입 검사를 통과했다(파일은 지웠다).
  - 확인 못 함: 실제 OS 한글 입력기, Chromium 밖의 브라우저.
