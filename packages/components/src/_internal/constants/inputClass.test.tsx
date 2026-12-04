import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import {
  expectFocusHalo,
  expectFocusRing,
  expectNoFocusHalo,
  focusBorderColor,
} from "../../../test/focus";
import { cn } from "../libs/cn";
import { inputBaseClass, inputGroupClass, inputSizeClass } from "./inputClass";

const forcedColors = (): boolean => matchMedia("(forced-colors: active)").matches;

/** transition-colors(fast 150ms)가 끝난 뒤 계산값을 읽는다. */
const settle = (): Promise<void> => new Promise((done) => setTimeout(done, 250));

interface GroupProps {
  readonly invalid?: boolean;
  readonly disabled?: boolean;
}

function SegmentGroup({ invalid = false, disabled = false }: GroupProps): ReactElement {
  return (
    <div
      role="group"
      aria-label="날짜"
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(inputSizeClass.md, inputGroupClass)}
    >
      <span role="spinbutton" aria-label="연" tabIndex={0}>
        2026
      </span>
      <button type="button" className="ms-auto focus-visible:focus-ring">
        달력
      </button>
    </div>
  );
}

const group = () => page.getByRole("group", { name: "날짜" });

describe("inputGroupClass", () => {
  test("평소 모양(테두리·바탕·글자·둥글기·크기)이 inputBaseClass 입력창과 같다", async () => {
    await render(
      <div data-theme="light">
        <SegmentGroup />
        <input aria-label="비교" className={cn(inputSizeClass.md, inputBaseClass)} />
      </div>,
    );
    const a = getComputedStyle(group().element());
    const b = getComputedStyle(page.getByRole("textbox", { name: "비교" }).element());
    for (const key of [
      "borderTopColor",
      "borderTopWidth",
      "backgroundColor",
      "color",
      "borderTopLeftRadius",
      "height",
      "fontSize",
      "fontWeight",
      "paddingInlineStart",
    ] as const) {
      expect(a[key], key).toBe(b[key]);
    }
  });

  test("세그먼트에 포커스가 있으면 group에 primary halo와 focus 테두리가 보인다", async () => {
    await render(
      <div data-theme="light">
        <SegmentGroup />
      </div>,
    );
    await userEvent.click(page.getByRole("spinbutton", { name: "연" }));
    await settle();
    expectFocusHalo(group().element());
    if (!forcedColors()) {
      expect(getComputedStyle(group().element()).borderTopColor).toBe(focusBorderColor.primary);
    }
  });

  test("data-invalid면 평소에도 오류 테두리이고, 세그먼트 포커스 때 오류 halo가 보인다", async () => {
    await render(
      <div data-theme="light">
        <SegmentGroup invalid />
      </div>,
    );
    if (!forcedColors()) {
      expect(getComputedStyle(group().element()).borderTopColor).toBe(focusBorderColor.danger);
    }
    await userEvent.click(page.getByRole("spinbutton", { name: "연" }));
    await settle();
    expectFocusHalo(group().element(), { tone: "danger" });
    if (!forcedColors()) {
      expect(getComputedStyle(group().element()).borderTopColor).toBe(focusBorderColor.danger);
    }
  });

  test("안쪽 버튼에 포커스가 있으면 group halo는 없고 버튼 focus-ring만 보인다", async () => {
    await render(
      <div data-theme="light">
        <SegmentGroup />
      </div>,
    );
    await userEvent.click(page.getByRole("spinbutton", { name: "연" }));
    await userEvent.keyboard("{Tab}");
    const button = page.getByRole("button", { name: "달력" });
    await expect.element(button).toHaveFocus();
    await settle();
    expectNoFocusHalo(group().element());
    expectFocusRing(button.element());
  });

  test("data-disabled면 disabled 바탕·테두리·글자가 된다", async () => {
    await render(
      <div data-theme="light">
        <SegmentGroup disabled />
        <input aria-label="비교" disabled className={cn(inputSizeClass.md, inputBaseClass)} />
      </div>,
    );
    const a = getComputedStyle(group().element());
    const b = getComputedStyle(page.getByRole("textbox", { name: "비교" }).element());
    for (const key of ["borderTopColor", "backgroundColor", "color", "cursor"] as const) {
      expect(a[key], key).toBe(b[key]);
    }
  });
});
