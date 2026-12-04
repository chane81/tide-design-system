# 09. 입력 칸 포커스로 달력 열기

Status: resolved
Type: task
Blocked by: 07

## 문제

지금은 달력 버튼을 눌러야만 달력이 열린다. 사용자 결정(2026-12-04)으로 입력 칸에 포커스가 들어오면 달력 Popover를 바로 연다. 포커스는 칸에 그대로 두어 열린 채 바로 연·월·일을 칠 수 있어야 한다([ADR 0045](../../../decisions/0045-date-picker-react-aria-iso-string.md)).

## 범위

- 기본 동작으로 한다(prop 없음).
- **열림:** 세그먼트(또는 group 빈 곳을 눌러 세그먼트로 간 포커스)에 포커스가 group·Popover 밖에서 새로 들어오면 연다. 마우스·터치·Tab 모두. `disabled`·`readOnly`면 열지 않는다.
- **포커스:** 칸에 그대로 둔다. 이 경우 Popover는 non-modal(바깥 inert·스크롤 잠금·포커스 가두기 없음)로 둔다. 친 값이 완성되면 달력이 그 달로 따라간다.
- **닫힘:** 날짜 고르기, Escape(포커스는 칸에 남음), 포커스가 group·Popover 밖으로 나감, 바깥 클릭.
- **다시 열지 않음:** Escape로 닫은 뒤, 달력에서 고른 뒤 칸·버튼으로 돌아오는 포커스. 포커스만으로는 열지 않고, 그 칸을 다시 누르면 연다.
- **달력 아이콘:** 버튼이 아닌 장식 아이콘(사용자 결정 2026-12-04). 입력 칸 빈 곳·아이콘을 눌러도 한 번에 연다. grid로는 Alt+↓로 들어간다(닫힘·열림 모두).
- 접근성 연결(`aria-expanded` 등)은 React Aria가 주는 것을 확인해 맞춘다.
- 테스트, docs 스토리 play, MDX 동작 설명, changeset.

## 완료 조건

- `pnpm turbo run typecheck test build smoke --affected`, `pnpm lint`, `pnpm format:check` 통과

## Comments

### 2026-12-04 구현

- `DatePicker/hooks/useOpenOnFocus.ts`: group `onFocus`에서 세그먼트(`data-segment`)로 포커스가 group·Popover 밖에서 들어오면 `fieldMode`로 연다. `onBlur`는 포커스가 group·Popover 밖으로 가면 닫는다(`relatedTarget`이 없으면 바깥 클릭 처리에 맡김). `onKeyDown` Esc로 닫고, Alt+↓·↑는 grid로 들어간다.
- 다시 열지 않기: Popover 안에 포커스가 있는 채 닫히면 FocusScope가 퇴장 전환 뒤 rAF에 포커스를 돌려준다(`relatedTarget` 없음). 닫힐 때 깃발을 세우고 다음 `focusin` 한 번을 무시한다. Esc는 포커스가 칸에 남아 `focusin`이 없다.
- Popover: `fieldMode`면 `usePopover` `isNonModal`(inert·스크롤 잠금 없음, `isDismissable` 꺼짐)이라 `useInteractOutside`로 바깥 클릭을 직접 닫고, `shouldCloseOnInteractOutside`로 group을 바깥에서 뺀다. `useDialog`는 열릴 때 dialog로 포커스를 옮겨 빼고 `role="dialog"`·`tabIndex`·`aria-labelledby`를 직접 붙였다. 가두기는 `OverlayPortal` `containFocus`(Overlay `shouldContainFocus`)로 달력 모드에서만 켠다. grid 포커스는 `Calendar` `autoFocus` 대신 Inner effect가 `tabindex="0"` 칸에 준다(열린 채 모드를 바꿀 때도 같은 길).
- 달력 따라가기: `Calendar`가 값이 바뀌면 `setFocusedDate`로 그 달을 보인다(react-stately 3.51.0 `useCalendarState`는 값이 바뀌어도 포커스 날을 옮기지 않는다). Calendar를 `key`로 다시 만들면 고를 때 칸이 DOM에서 빠져 위 깃발이 서지 않아 쓰지 않았다.
- `_internal`: `usePopoverOverlay`에 `shouldCloseOnInteractOutside`, `OverlayPortal`에 `containFocus` 옵션을 더했다. 기존 사용처는 기본값이라 그대로다.
- 바뀐 기존 테스트: 「범위 밖 날짜를 치면 오류 상태」와 「폼 제출·reset」은 칸을 누른 뒤 아래 버튼을 누른다. 열린 달력이 버튼을 덮어 클릭이 막히므로 먼저 Esc로 닫게 했다.
- 문서: MDX에 「달력 열기」 절, 포커스·키보드 표(Esc, Alt+↓) 갱신. 스토리 play는 달력 버튼으로 열어 그대로 통과한다.
- changeset: `date-picker.md`(미배포 minor) 문구를 고치고 empty changeset을 더했다.
- 확인하지 못한 것: 실제 스크린리더 낭독, 모바일 실기기 터치(가상 키보드와 Popover가 함께 뜨는 모양), Storybook 눈 확인.
- 2026-12-04 사용자 지적 반영: 날짜를 고른 뒤 입력 칸을 다시 눌러도 열리지 않았다. 포커스가 이미 칸에 있어 focus 이벤트가 없었다.
  - group `onPointerDownCapture`로 닫힌 입력 칸을 누르면 연다. 포커스가 group 밖에 있으면 onFocus에 맡긴다(포커스보다 먼저 열면 FocusScope가 바깥을 복원 대상으로 기억한다).
  - 테스트 「Esc 뒤 같은 칸을 눌러도 열리지 않는다」를 「누르면 열린다」로 바꿨고, 날짜 선택 뒤 다시 누르면 열리는 검사를 더했다.

### 2026-12-04 입력 중 동작·모양 (사용자 결정)

- 달력은 칸 입력이 끝난 뒤에만 따라간다. `DatePicker/hooks/useSegmentEntry.ts`가 react-aria 3.53.1 `useDateSegment`의 다음 칸 이동 조건(`libs/segmentEntry.ts`)을 따라 「치는 중」을 group에 알리고, group은 치는 중이 아닐 때만 달력 값을 바꾼다. 칸을 떠나거나(blur) ↑↓·PageUp/Down·Home/End로 바꾸면 끝난 것으로 본다. `onValueChange`·폼 값은 그대로 키마다 바뀐다.
- 포커스된 칸: `bg-primary-solid` + `text-on-solid` → `bg-primary-subtle` + 글자색 그대로. 대비 text-default 8.59(light)·11.28(dark), 자리표시 text-muted 5.39·6.80. foundation `contrastPairs`에 등록했다. forced-colors는 `Highlight`·`HighlightText` 그대로다.
- 커서: React Aria가 `caret-color: transparent`를 주고 `selectionchange`마다 선택을 칸 앞(offset 0)으로 접는다. 실제 caret을 보이면 값 앞에 서고 끝으로 옮기면 접기와 맞선다. 그래서 `::after`로 1px 커서를 값 끝(빈 칸은 자리표시 앞)에 그리고 foundation에 `animate-caret-blink`(1s step-end)를 더했다. reduced motion이면 깜빡이지 않는다. 요청의 「caret-color가 transparent가 아님」 테스트는 「::after 커서가 보이고 깜빡임」으로 바꿨다.
- 기존 테스트는 바뀌지 않았다. 한글 입력기 조합 테스트는 그대로 통과한다. 모바일 실기기는 확인하지 못했다.
- 2026-12-04 사용자 결정: 치는 중인 칸은 친 숫자 그대로(`2`) 보이고, 칸 입력이 끝나거나 칸을 떠나면 0을 채운다(`02`). `useSegmentEntry`가 치는 중인 숫자를 state로 돌려준다.
  - 월 칸 `2`처럼 더 붙일 수 없는 숫자는 React Aria대로 바로 끝나 다음 칸으로 간다. Backspace로 한 글자씩 지우기, `00`에서 밀어 넣기는 검토했지만 지금 동작을 유지하기로 했다(사용자 결정).

### 2026-12-04 달력 아이콘을 장식으로 (사용자 결정)

- 문제: 포커스가 바깥일 때 입력 칸 빈 곳을 두 번 눌러야 열렸다. react-aria 3.53.1 `useDatePickerGroup`은 group 자체를 누르면 마지막 tabbable로 포커스를 주는데 그것이 달력 버튼이었다. `useOpenOnFocus`는 `data-segment` 포커스만 열어 첫 누름이 무시됐다.
- 달력 버튼을 없애고 `CalendarIcon`을 장식으로 둔다(`aria-hidden`, `pointer-events: none`, `text-muted`, disabled면 `text-disabled`). 아이콘 자리·크기는 버튼 안 아이콘과 같다(입력 끝에서 9·13·15px, 16·16·20px). 이제 빈 곳·아이콘 누름은 마지막 칸(비었으면 첫 칸, 구분자는 그 앞 칸)으로 가 첫 누름에 열린다. `useOpenOnFocus`의 `openCalendar`와 누름의 `button` 예외는 지웠다.
- 접근성: WAI-ARIA 1.2에서 `aria-expanded`는 group·spinbutton이 받지 않아 열림 상태를 붙일 곳이 없다. 전역 `aria-controls`만 열린 동안 group에 붙인다. dialog 이름은 사라진 버튼 id 대신 자기 `aria-label`(「달력」)+label로 잇는다(`useDatePicker`의 `dialogProps.aria-labelledby`가 버튼 id를 가리키기 때문). 한계와 Alt+↓ 안내는 MDX·ADR 0045에 적었다.
- 바뀐 기존 테스트(달력 버튼 전제):
  - 「달력 버튼으로 열면 …」「Esc로 닫으면 포커스가 달력 버튼으로」: 키보드로 grid에 들어가는 길이 Alt+↓뿐이라 Tab → Alt+↓로 열고, 포커스는 칸(년)으로 돌아오는지 본다. dialog 이름 「달력 생일」을 함께 본다.
  - 「←→ DOM 순서」: 마지막 칸 다음 →는 버튼이 없어 그 칸에 머문다.
  - 「칸 포커스로 열기」 `aria-expanded` 검사 → group `aria-controls`가 dialog id를 가리키는지.
  - 「Tab으로 group을 떠나면 닫힌다. 달력 버튼까지는 열려 있다」 → 마지막 칸 다음 Tab에서 닫힌다.
  - 「열린 채 달력 버튼을 누르면 grid로」 → 「닫힌 채 Alt+↓로 grid」로 바꿨다(열린 채 Alt+↓는 기존 테스트).
  - disabled·readOnly의 「달력 버튼이 막힌다」 → 아이콘 색이 칸과 같이 흐림(forced-colors는 svg `color`를 바꾸지 않아 제외), readOnly는 달력이 열리지 않음.
  - size 테스트: 버튼 위치 → 아이콘 크기·오른쪽 여백·세로 가운데.
  - 스토리 play: 달력 버튼 대신 첫 칸을 누르고 Alt+↓로 grid에 들어간다(axe 통과).
- 더한 테스트: 포커스 바깥에서 빈 곳 한 번(값 있음 → 일 칸, 없음 → 년 칸), 구분자(앞 칸), 아이콘, 칸에 포커스가 있고 닫힌 채 빈 곳 한 번, 아이콘이 포커스 대상이 아님.
- Storybook 기본 스토리 Playwright 확인: blur 뒤 빈 곳·아이콘 한 번 클릭 → 열림, 포커스 「일」 칸. 닫힌 채 Alt+↓ → grid 「4」.
