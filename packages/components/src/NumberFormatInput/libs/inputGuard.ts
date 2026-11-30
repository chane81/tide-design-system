import type { MaskitoElement, MaskitoPlugin } from "@maskito/core";

import { findEdit, intendedEdit, type FieldEdit, type FieldState } from "./fieldEdit";

export interface InputGuardHandlers {
  /** 이 글자 중에 받을 수 있는 글자가 하나라도 있는지 */
  readonly accepts: (text: string) => boolean;
  /** 마지막으로 확정한 화면 글자. 조합 중에 바깥 값이 바뀌었는지 볼 때 쓴다. */
  readonly getCommittedText: () => string;
  readonly onCompositionChange: (composing: boolean) => void;
}

// 값이 통째로 바뀌는 입력(자동 완성, 실행 취소 등)은 Maskito에 맡긴다.
const replayableTypes: ReadonlySet<string> = new Set([
  "insertText",
  "insertCompositionText",
  "insertFromComposition",
  "deleteContentBackward",
  "deleteContentForward",
  "deleteCompositionText",
]);

function readState(element: MaskitoElement): FieldState {
  const { value, selectionStart, selectionEnd } = element;

  return { value, selection: [selectionStart ?? value.length, selectionEnd ?? value.length] };
}

function writeState(element: MaskitoElement, { value, selection }: FieldState): void {
  // 값을 바꾸면 브라우저가 커서를 끝으로 옮기므로 선택도 같은 순간에 되돌린다.
  if (element.value !== value) element.value = value;
  if (element.matches(":focus")) element.setSelectionRange(selection[0], selection[1]);
}

/**
 * Maskito가 `beforeinput`에서 막거나 계산하지 못한 변경(취소할 수 없는 입력, `beforeinput` 없는 입력, 조합)을
 * 입력 전 상태로 되돌린 뒤 같은 변경을 Maskito의 `beforeinput` 처리에 다시 넘긴다. 타이머는 쓰지 않는다.
 * Maskito보다 먼저 이벤트를 받아야 하므로 plugins의 맨 앞에 둔다(ADR 0043).
 */
export function createInputGuard(handlers: InputGuardHandlers): MaskitoPlugin {
  return (element) => {
    const abort = new AbortController();
    const { signal } = abort;
    let known = readState(element);
    let pending: { event: InputEvent; state: FieldState } | null = null;
    let composition: { state: FieldState; committed: string } | null = null;
    let replaying = false;

    const replay = (before: FieldState, inputType: string, edit: FieldEdit): void => {
      const isDeletion = edit.text === "";
      replaying = true;
      // 취소할 수 없는 beforeinput에서 Maskito가 계산해 둔 값을 먼저 비운다.
      element.dispatchEvent(new InputEvent("input", { inputType: "insertCompositionText" }));
      writeState(element, { value: before.value, selection: [edit.from, edit.to] });
      const event = new InputEvent("beforeinput", {
        cancelable: true,
        inputType: !isDeletion
          ? "insertText"
          : inputType === "deleteContentForward"
            ? inputType
            : "deleteContentBackward",
        data: isDeletion ? null : edit.text,
      });
      const accepted = !(isDeletion && edit.from === edit.to) && element.dispatchEvent(event);
      replaying = false;
      if (!accepted && !isDeletion) writeState(element, before);
    };

    const startComposition = (): void => {
      composition = { state: readState(element), committed: handlers.getCommittedText() };
      handlers.onCompositionChange(true);
    };

    const endComposition = (): void => {
      composition = null;
      known = readState(element);
      handlers.onCompositionChange(false);
    };

    const finishComposition = (): void => {
      if (!composition) return;
      const { state, committed } = composition;
      pending = null;
      const external = handlers.getCommittedText();
      if (external !== committed) {
        // 조합 중에 바깥 값이 바뀌면 바깥 값을 쓰고 조합한 글자는 버린다.
        writeState(element, { value: external, selection: [external.length, external.length] });
      } else if (element.value !== state.value) {
        const edit = findEdit(state, readState(element));
        if (edit.text === "" && state.selection[0] !== state.selection[1]) {
          writeState(element, state);
        } else {
          replay(state, "insertText", edit);
        }
      }
      endComposition();
      // Chromium은 compositionend 뒤에 input을 보내지 않는다. Maskito와 React가 확정 값을 읽게 알린다.
      element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
      known = readState(element);
    };

    element.addEventListener(
      "beforeinput",
      (event) => {
        if (replaying || !event.isTrusted) return;
        // compositionstart·compositionend 없이 조합이 바뀌는 브라우저가 있어 이벤트의 조합 상태를 따른다.
        const { isComposing } = event as InputEvent;
        if (composition && !isComposing) finishComposition();
        else if (!composition && isComposing) startComposition();
        if (composition) return;
        pending = { event: event as InputEvent, state: readState(element) };
      },
      { signal },
    );

    element.addEventListener(
      "input",
      (event) => {
        if (replaying || !event.isTrusted) return;
        if (composition) {
          const { text } = findEdit(composition.state, readState(element));
          // 받을 글자가 없는 조합(한글)은 바로 되돌린다. 숫자는 조합이 끊기지 않게 끝날 때까지 기다린다.
          if (text !== "" && !handlers.accepts(text)) {
            writeState(element, composition.state);
            // Chromium은 조합 중 값을 바꾸면 compositionend 없이 조합을 끝낸다.
            endComposition();
          }

          return;
        }
        const { inputType } = event as InputEvent;
        const seen = pending;
        pending = null;
        if (!replayableTypes.has(inputType)) return;
        const handled =
          seen?.event.inputType === inputType &&
          seen.event.cancelable &&
          !seen.event.defaultPrevented;
        const before = seen?.state ?? known;
        if (handled || element.value === before.value) return;
        // Maskito가 beforeinput에서 커서를 옮기면 브라우저가 옮긴 자리를 지워 바뀐 글자로는 의도를 알 수 없다.
        const edit = seen
          ? intendedEdit(seen.event.inputType, seen.event.data, before)
          : findEdit(before, readState(element));
        replay(before, inputType, edit);
      },
      { capture: true, signal },
    );

    element.addEventListener(
      "input",
      () => {
        if (!replaying && !composition) known = readState(element);
      },
      { signal },
    );
    element.addEventListener("compositionstart", startComposition, { signal });
    element.addEventListener("compositionend", finishComposition, { signal });
    element.addEventListener("blur", finishComposition, { capture: true, signal });
    element.addEventListener("focus", () => (known = readState(element)), { signal });
    element.ownerDocument.addEventListener(
      "selectionchange",
      () => {
        if (!composition && element.matches(":focus")) known = readState(element);
      },
      { signal },
    );

    return () => {
      if (composition) handlers.onCompositionChange(false);
      abort.abort();
    };
  };
}
