import { act, useState, type ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import { captureExit } from "../../test/motion";
import { Button } from "../Button/Button";
import { Field } from "../Field/Field";
import { DatePicker, type DatePickerProps } from "./index";

/** Field label 「생일」 안의 DatePicker. */
function Birthday(props: Partial<DatePickerProps>): ReactElement {
  return (
    <div data-theme="light">
      <Field label="생일">
        <DatePicker data-testid="group" name="birthday" {...props} />
      </Field>
      <button type="button" data-testid="after">
        다음
      </button>
    </div>
  );
}

const group = (): HTMLElement => page.getByTestId("group").element() as HTMLElement;
/** 구분자를 포함해 화면에 보이는 입력 글자 */
const shown = (): string => group().textContent ?? "";
const segments = (): HTMLElement[] => [
  ...group().querySelectorAll<HTMLElement>('[role="spinbutton"]'),
];
const segment = (name: "년" | "월" | "일"): HTMLElement => {
  const found = segments().find((element) => element.getAttribute("aria-label")?.startsWith(name));
  if (!found) throw new Error(`${name} 칸이 없다`);

  return found;
};
const calendarIcon = (): SVGElement => group().querySelector("svg") as SVGElement;
const dialog = (): HTMLElement | null => document.querySelector('[role="dialog"]');
const hiddenInput = (): HTMLInputElement =>
  group().querySelector<HTMLInputElement>("input") as HTMLInputElement;
const focusedText = (): string => document.activeElement?.textContent ?? "";
const calendarTitle = (): string | undefined => dialog()?.querySelector("h2")?.textContent;
const selectedDay = (): string | undefined =>
  dialog()?.querySelector('[aria-selected="true"]')?.textContent;

async function focusSegment(name: "년" | "월" | "일"): Promise<void> {
  await userEvent.click(segment(name));
  await expect.poll(() => document.activeElement).toBe(segment(name));
}

/** Tab으로 첫 칸에 들어가 열린 달력에 Alt+↓로 들어간다. */
async function openCalendar(): Promise<void> {
  await userEvent.tab();
  await expect.poll(dialog).not.toBeNull();
  await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
  await expect.poll(() => dialog()?.contains(document.activeElement)).toBe(true);
}

/** group 안 `x`(group 왼쪽 기준) 지점을 누른다. 아이콘은 pointer-events가 없어 group이 누름을 받는다. */
async function clickGroupAt(x: number): Promise<void> {
  await userEvent.click(group(), {
    position: { x, y: group().getBoundingClientRect().height / 2 },
  });
}

/** 마지막 칸과 아이콘 사이 빈 곳의 x(group 왼쪽 기준) */
const emptyAreaX = (): number => {
  const left = group().getBoundingClientRect().left;
  const last = segments().at(-1)?.getBoundingClientRect().right ?? left;

  return (last + calendarIcon().getBoundingClientRect().left) / 2 - left;
};

async function expectClosed(): Promise<void> {
  await expect.poll(dialog).toBeNull();
}

/** 칸 포커스로 열린 달력을 닫는다. 열린 달력이 아래 버튼을 덮는다. */
async function closeWithEscape(): Promise<void> {
  await userEvent.keyboard("{Escape}");
  await expectClosed();
}

/** 다시 열리는 일이 없는지 볼 시간. 포커스 복원은 퇴장 전환 뒤 rAF에 일어난다. */
const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 400));

describe("세그먼트 입력", () => {
  test("숫자를 치면 칸이 찰 때마다 다음 칸으로 가고, 세 칸이 다 차면 ISO 값으로 한 번 부른다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(segment("년"));

    await userEvent.keyboard("2026");
    await expect.poll(() => document.activeElement).toBe(segment("월"));
    await userEvent.keyboard("12");
    await expect.poll(() => document.activeElement).toBe(segment("일"));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("4");

    await expect.poll(shown).toBe("2026-12-04");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-04");
    expect(hiddenInput().value).toBe("2026-12-04");
  });

  test("↑↓로 칸 값을 하나씩 바꾼다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onValueChange={onValueChange} />);
    await focusSegment("일");

    await userEvent.keyboard("{ArrowUp}");
    await expect.poll(shown).toBe("2026-12-05");
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(shown).toBe("2026-12-04");
    expect(onValueChange.mock.calls).toEqual([["2026-12-05"], ["2026-12-04"]]);
  });

  test("Backspace로 칸을 모두 지우면 null로 부르고 자리표시가 보인다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onValueChange={onValueChange} />);
    await focusSegment("일");

    // 칸이 비면 Backspace가 앞 칸으로 간다. 연도는 한 자리씩 지워진다.
    for (let press = 0; press < 12 && shown() !== "yyyy-MM-dd"; press += 1) {
      await userEvent.keyboard("{Backspace}");
    }

    await expect.poll(shown).toBe("yyyy-MM-dd");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(hiddenInput().value).toBe("");
  });
});

describe("format", () => {
  test.each([
    [undefined, "2026-12-04", ["년", "월", "일"]],
    ["yyyy.MM.dd", "2026.12.04", ["년", "월", "일"]],
    ["yyyy/MM/dd", "2026/12/04", ["년", "월", "일"]],
    ["dd.MM.yyyy", "04.12.2026", ["일", "월", "년"]],
  ])("format %s이면 %s로 보이고 칸 순서가 형식을 따른다", async (format, text, order) => {
    await render(<Birthday defaultValue="2026-12-04" format={format} />);

    await expect.poll(shown).toBe(text);
    expect(segments().map((element) => element.getAttribute("aria-label")?.split(",")[0])).toEqual(
      order,
    );
    expect(hiddenInput().value).toBe("2026-12-04");
  });

  test("한 자리 월·일도 0을 채운다", async () => {
    await render(<Birthday defaultValue="2026-03-09" />);
    await expect.poll(shown).toBe("2026-03-09");
  });

  test("빈 칸에는 토큰이 자리표시로 보이고, 구분자는 스크린리더에서 숨긴다", async () => {
    await render(<Birthday format="dd.MM.yyyy" />);

    await expect.poll(shown).toBe("dd.MM.yyyy");
    expect(segments().every((element) => element.hasAttribute("data-placeholder"))).toBe(true);
    const separators = [...group().querySelectorAll('[aria-hidden="true"]')].filter(
      (element) => element.textContent === ".",
    );
    expect(separators).toHaveLength(2);
  });

  test("잘못된 format(소문자 mm)이면 경고하고 기본 형식을 쓴다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      await render(<Birthday defaultValue="2026-12-04" format="yyyy.mm.dd" />);

      await expect.poll(shown).toBe("2026-12-04");
      expect(warn.mock.calls.some(([message]) => String(message).includes("yyyy.mm.dd"))).toBe(
        true,
      );
    } finally {
      warn.mockRestore();
    }
  });

  test('locale="en-US"여도 칸 순서는 format을 따르고 칸 이름만 영어가 된다', async () => {
    await render(<Birthday defaultValue="2026-12-04" locale="en-US" />);

    await expect.poll(shown).toBe("2026-12-04");
    expect(segments().map((element) => element.getAttribute("aria-label")?.split(",")[0])).toEqual([
      "year",
      "month",
      "day",
    ]);
  });
});

describe("칸 순서와 이름(스크린리더)", () => {
  test("locale과 다른 순서(dd.MM.yyyy, en-US)로 그려도 ←→가 DOM 순서대로 움직인다", async () => {
    await render(<Birthday defaultValue="2026-12-04" format="dd.MM.yyyy" locale="en-US" />);
    await userEvent.tab();
    expect(focusedText()).toBe("04");

    await userEvent.keyboard("{ArrowRight}");
    expect(focusedText()).toBe("12");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedText()).toBe("2026");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedText()).toBe("2026");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedText()).toBe("12");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedText()).toBe("04");
  });

  test("각 칸은 년·월·일과 Field label로 읽힌다", async () => {
    await render(<Birthday defaultValue="2026-12-04" format="dd.MM.yyyy" />);

    await expect.element(page.getByRole("group", { name: "생일" })).toBeInTheDocument();
    await expect.element(segment("일")).toHaveAccessibleName("일, 생일");
    await expect.element(segment("월")).toHaveAccessibleName("월, 생일");
    await expect.element(segment("년")).toHaveAccessibleName("년, 생일");
    expect(segment("일")).toHaveAttribute("aria-valuetext");
  });
});

describe("달력", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("Alt+↓로 들어가면 고른 날에 포커스가 가고, Enter로 고르면 닫히며 값과 포커스가 칸으로 돌아온다", async () => {
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();
    await render(
      <Birthday
        defaultValue="2026-12-04"
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
      />,
    );
    await openCalendar();
    await expect.element(page.getByRole("dialog", { name: "달력 생일" })).toBeInTheDocument();
    expect(focusedText()).toBe("4");
    expect(onOpenChange.mock.calls).toEqual([[true]]);

    await userEvent.keyboard("{ArrowRight}");
    expect(focusedText()).toBe("5");
    await userEvent.keyboard("{Enter}");

    await expectClosed();
    await expect.poll(shown).toBe("2026-12-05");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-05");
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    await expect.poll(() => document.activeElement).toBe(segment("년"));
    await settle();
    expect(dialog()).toBeNull();
  });

  test("값이 없으면 오늘에 포커스한다", async () => {
    vi.setSystemTime(new Date(2026, 11, 15, 12));
    await render(<Birthday />);
    await openCalendar();

    expect(focusedText()).toBe("15");
    expect(dialog()?.querySelector("h2")?.textContent).toBe("2026년 12월");
  });

  test("grid에서 Esc로 닫으면 값은 그대로이고 포커스가 칸으로 돌아온다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onValueChange={onValueChange} />);
    await openCalendar();
    const exit = captureExit(dialog() as HTMLElement, () => true);

    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{Escape}");

    await expect(exit).resolves.toBe(true);
    await expectClosed();
    expect(onValueChange).not.toHaveBeenCalled();
    await expect.poll(shown).toBe("2026-12-04");
    await expect.poll(() => document.activeElement).toBe(segment("년"));
  });

  test("min·max 밖과 isDateUnavailable 날은 고를 수 없다", async () => {
    const onValueChange = vi.fn();
    await render(
      <Birthday
        defaultValue="2026-12-04"
        min="2026-12-03"
        max="2026-12-20"
        isDateUnavailable={({ date }) => date === "2026-12-05"}
        onValueChange={onValueChange}
      />,
    );
    await openCalendar();

    await userEvent.keyboard("{ArrowRight}");
    expect(focusedText()).toBe("5");
    await userEvent.keyboard("{Enter}");
    expect(dialog()).not.toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowLeft}");
    await userEvent.keyboard("{ArrowLeft}");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedText()).toBe("3");
  });

  test('"weekend"면 주말을 고를 수 없고, 쳐서 넣으면 오류 상태가 된다', async () => {
    const onValueChange = vi.fn();
    // 2026-12-04는 금요일이다.
    await render(
      <Birthday
        defaultValue="2026-12-04"
        isDateUnavailable="weekend"
        onValueChange={onValueChange}
      />,
    );
    await openCalendar();

    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{Enter}");
    expect(dialog()).not.toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    await closeWithEscape();

    await focusSegment("일");
    await userEvent.keyboard("{ArrowUp}");
    await expect.poll(shown).toBe("2026-12-05");
    await closeWithEscape();
    await userEvent.click(page.getByTestId("after"));
    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
  });

  test("범위 밖 날짜를 치면 오류 상태가 된다", async () => {
    await render(<Birthday defaultValue="2026-12-04" min="2026-12-03" />);
    await focusSegment("일");

    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(shown).toBe("2026-12-02");
    await closeWithEscape();
    // native 검증은 포커스가 입력 칸을 떠날 때 오류를 보인다.
    await userEvent.click(page.getByTestId("after"));
    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
    expect(segment("일")).toHaveAttribute("aria-invalid", "true");
  });
});

describe("칸 포커스로 열기", () => {
  test("칸을 누르면 달력이 열리고 포커스는 칸에 남는다", async () => {
    const onOpenChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onOpenChange={onOpenChange} />);
    await focusSegment("월");

    await expect.poll(dialog).not.toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(document.activeElement).toBe(segment("월"));
    expect(dialog()?.querySelector("h2")?.textContent).toBe("2026년 12월");
    expect(group()).toHaveAttribute("aria-controls", dialog()?.id);
  });

  test("Tab으로 들어와도 열린다", async () => {
    await render(<Birthday />);
    await userEvent.tab();

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("년"));
  });

  test("포커스가 바깥일 때 빈 곳을 한 번 누르면 열리고 포커스는 마지막 칸에 간다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    (document.activeElement as HTMLElement | null)?.blur();

    await clickGroupAt(emptyAreaX());

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("일"));
  });

  test("값이 없으면 빈 곳을 누를 때 포커스는 첫 칸에 간다", async () => {
    await render(<Birthday />);

    await clickGroupAt(emptyAreaX());

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("년"));
  });

  test("칸 사이 구분자를 누르면 열리고 포커스는 그 앞 칸에 간다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    const separator = group().querySelectorAll<HTMLElement>('[aria-hidden="true"]')[0];
    const left = group().getBoundingClientRect().left;
    const rect = (separator as HTMLElement).getBoundingClientRect();

    await clickGroupAt(rect.left + rect.width / 2 - left);

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("년"));
  });

  test("달력 아이콘을 누르면 열리고 포커스는 칸에 간다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    const left = group().getBoundingClientRect().left;
    const icon = calendarIcon().getBoundingClientRect();

    await clickGroupAt(icon.left + icon.width / 2 - left);

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("일"));
  });

  test("달력 아이콘은 장식이라 포커스 대상이 아니고 스크린리더에서 숨는다", async () => {
    await render(<Birthday />);

    expect(group().querySelector("button")).toBeNull();
    expect(calendarIcon()).toHaveAttribute("aria-hidden", "true");
    expect(calendarIcon()).not.toHaveAttribute("tabindex");
    expect(getComputedStyle(calendarIcon()).pointerEvents).toBe("none");
  });

  test("포커스가 칸에 있고 닫혀 있을 때 빈 곳을 한 번 누르면 열린다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await focusSegment("년");
    await closeWithEscape();

    await clickGroupAt(emptyAreaX());

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("일"));
  });

  test("열린 채 숫자를 치면 값이 들어가고 달력이 그 달로 간다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday onValueChange={onValueChange} />);
    await userEvent.tab();
    await expect.poll(dialog).not.toBeNull();

    await userEvent.keyboard("2027");
    await expect.poll(() => document.activeElement).toBe(segment("월"));
    await userEvent.keyboard("03");
    await expect.poll(() => document.activeElement).toBe(segment("일"));
    await userEvent.keyboard("15");

    await expect.poll(shown).toBe("2027-03-15");
    expect(onValueChange).toHaveBeenLastCalledWith("2027-03-15");
    await expect.poll(() => dialog()?.querySelector("h2")?.textContent).toBe("2027년 3월");
    expect(dialog()?.querySelector('[aria-selected="true"]')?.textContent).toBe("15");
    expect(document.activeElement).toBe(segment("일"));
  });

  test("열린 채 일 칸에 1을 치면 달력은 그대로고, 2를 더 쳐 칸 입력이 끝나면 12일로 간다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await focusSegment("일");
    await expect.poll(dialog).not.toBeNull();

    await userEvent.keyboard("1");
    await expect.poll(shown).toBe("2026-12-1");
    await settle();
    expect(selectedDay()).toBe("4");

    await userEvent.keyboard("2");

    await expect.poll(shown).toBe("2026-12-12");
    await expect.poll(selectedDay).toBe("12");
  });

  test("열린 채 연 칸에 202까지는 달력이 그대로고, 2026에서 그 해로 간다", async () => {
    await render(<Birthday defaultValue="2025-05-04" />);
    await focusSegment("년");
    await expect.poll(dialog).not.toBeNull();

    await userEvent.keyboard("202");
    await expect.poll(shown).toBe("202-05-04");
    await settle();
    expect(calendarTitle()).toBe("2025년 5월");

    await userEvent.keyboard("6");

    await expect.poll(calendarTitle).toBe("2026년 5월");
    expect(selectedDay()).toBe("4");
  });

  test("치던 칸을 떠나면 그때 친 값으로 달력이 간다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await focusSegment("일");
    await expect.poll(dialog).not.toBeNull();
    await userEvent.keyboard("1");
    await settle();
    expect(selectedDay()).toBe("4");

    await userEvent.keyboard("{ArrowLeft}");

    await expect.poll(() => document.activeElement).toBe(segment("월"));
    await expect.poll(selectedDay).toBe("1");
  });

  test("치는 중에는 친 숫자 그대로 보이고, 칸 입력이 끝나거나 칸을 떠나면 0을 채운다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await focusSegment("일");
    await userEvent.keyboard("2");
    await expect.poll(() => segment("일").textContent).toBe("2");
    await userEvent.keyboard("5");
    await expect.poll(() => segment("일").textContent).toBe("25");

    await focusSegment("월");
    await userEvent.keyboard("1");
    await expect.poll(() => segment("월").textContent).toBe("1");
    await focusSegment("일");
    await expect.poll(() => segment("월").textContent).toBe("01");

    await focusSegment("월");
    await userEvent.keyboard("3");
    await expect.poll(() => segment("월").textContent).toBe("03");
  });

  test("Esc로 닫으면 포커스는 칸에 남고 다시 열리지 않는다. 칸을 다시 누르면 열린다", async () => {
    const onOpenChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onOpenChange={onOpenChange} />);
    await focusSegment("일");
    await expect.poll(dialog).not.toBeNull();

    await closeWithEscape();
    expect(document.activeElement).toBe(segment("일"));
    await settle();
    expect(dialog()).toBeNull();

    await userEvent.click(segment("일"));

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("일"));
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  test("달력에서 날짜를 누르면 값이 들어가고 닫히며, 칸으로 돌아온 포커스로는 다시 열리지 않는다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onValueChange={onValueChange} />);
    await focusSegment("일");
    await expect.poll(dialog).not.toBeNull();
    const day = [
      ...(dialog()?.querySelectorAll<HTMLElement>('[role="gridcell"] > div') ?? []),
    ].find((element) => !element.hidden && element.textContent === "10");

    await userEvent.click(day as HTMLElement);

    await expectClosed();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-10");
    await expect.poll(() => document.activeElement).toBe(segment("일"));
    await settle();
    expect(dialog()).toBeNull();

    await userEvent.click(segment("일"));

    await expect.poll(dialog).not.toBeNull();
    expect(document.activeElement).toBe(segment("일"));
  });

  test("칸 사이 Tab은 열린 채 두고, 마지막 칸 다음 Tab은 group을 떠나며 닫는다(아이콘은 Tab 순서에 없다)", async () => {
    await render(<Birthday />);
    await userEvent.tab();
    await expect.poll(dialog).not.toBeNull();

    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(segment("일"));
    expect(dialog()).not.toBeNull();
    await userEvent.tab();

    await expectClosed();
    expect(document.activeElement).toBe(page.getByTestId("after").element());
  });

  test("바깥을 누르면 닫힌다", async () => {
    await render(
      <div>
        <p data-testid="outside">바깥</p>
        <Birthday />
      </div>,
    );
    await focusSegment("년");
    await expect.poll(dialog).not.toBeNull();

    await userEvent.click(page.getByTestId("outside"));

    await expectClosed();
  });

  test("달력 안 버튼으로 포커스가 옮겨 간 뒤 바깥을 누르면 닫히고 돌아온 포커스로 다시 열리지 않는다", async () => {
    const onOpenChange = vi.fn();
    await render(
      <div>
        <p data-testid="outside">바깥</p>
        <Birthday defaultValue="2026-12-04" onOpenChange={onOpenChange} />
      </div>,
    );
    await focusSegment("년");
    await expect.poll(dialog).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "이전" }));
    await expect.poll(calendarTitle).toBe("2026년 11월");

    await userEvent.click(page.getByTestId("outside"));

    await expectClosed();
    await settle();
    expect(dialog()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  test("readOnly·disabled면 열지 않는다", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = await render(
      <Birthday defaultValue="2026-12-04" readOnly onOpenChange={onOpenChange} />,
    );
    await focusSegment("일");
    await settle();
    expect(dialog()).toBeNull();

    await rerender(<Birthday defaultValue="2026-12-04" disabled onOpenChange={onOpenChange} />);
    await userEvent.click(segment("일"), { force: true });
    await settle();
    expect(dialog()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test("열린 채 Alt+↓를 누르면 값은 그대로 두고 grid로 포커스가 간다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await focusSegment("일");
    await expect.poll(dialog).not.toBeNull();

    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");

    await expect.poll(() => dialog()?.contains(document.activeElement)).toBe(true);
    expect(focusedText()).toBe("4");
    expect(shown()).toBe("2026-12-04");
  });

  test("닫힌 채 Alt+↓를 누르면 열고 grid로 포커스가 간다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await focusSegment("일");
    await closeWithEscape();

    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");

    await expect.poll(() => dialog()?.contains(document.activeElement)).toBe(true);
    expect(focusedText()).toBe("4");
    await userEvent.keyboard("{Escape}");
    await expectClosed();
    await expect.poll(() => document.activeElement).toBe(segment("일"));
    await settle();
    expect(dialog()).toBeNull();
  });
});

describe("연도·월 화면", () => {
  /** 열린 달력 안에서 이름으로 버튼을 찾는다. */
  const inDialog = (name: string): HTMLElement => {
    const found = [
      ...(dialog()?.querySelectorAll<HTMLElement>('button, [role="button"]') ?? []),
    ].find((element) => (element.getAttribute("aria-label") ?? element.textContent) === name);
    if (!found) throw new Error(`${name} 버튼이 없다`);

    return found;
  };

  test("연도 화면의 Esc는 날짜 화면으로 돌아가고 달력은 닫히지 않는다. 날짜 화면의 Esc는 닫는다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await openCalendar();
    await userEvent.click(inDialog("2026년, 연도 고르기"));
    await expect.poll(calendarTitle).toBe("2020-2029");
    await expect.poll(focusedText).toBe("2026");

    await userEvent.keyboard("{Escape}");

    await expect.poll(calendarTitle).toBe("2026년 12월");
    expect(dialog()).not.toBeNull();
    await expect.poll(focusedText).toBe("4");
    await closeWithEscape();
    await expect.poll(() => document.activeElement).toBe(segment("년"));
  });

  test("값이 있으면 달을 고르면 칸의 월이, 해를 고르면 칸의 연도가 바뀌고 달력은 열려 있다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday defaultValue="2020-03-12" onValueChange={onValueChange} />);
    await openCalendar();

    await userEvent.click(inDialog("3월, 월 고르기"));
    await userEvent.click(inDialog("6월"));

    await expect.poll(shown).toBe("2020-06-12");
    expect(hiddenInput().value).toBe("2020-06-12");
    expect(onValueChange).toHaveBeenLastCalledWith("2020-06-12");
    await expect.poll(calendarTitle).toBe("2020년 6월");
    await expect.poll(selectedDay).toBe("12");
    expect(dialog()).not.toBeNull();

    await userEvent.click(inDialog("2020년, 연도 고르기"));
    await userEvent.click(inDialog("2024"));

    await expect.poll(shown).toBe("2024-06-12");
    expect(onValueChange).toHaveBeenLastCalledWith("2024-06-12");
    await expect.poll(() => inDialog("2024년, 연도 고르기")).toBeTruthy();
    await expect.poll(focusedText).toBe("6월");
    expect(dialog()).not.toBeNull();
  });

  test("일이 고른 달을 넘으면 끝날로, min·max 밖이면 경계로 맞춘다", async () => {
    await render(<Birthday defaultValue="2024-01-31" max="2024-12-15" />);
    await openCalendar();

    await userEvent.click(inDialog("1월, 월 고르기"));
    await userEvent.click(inDialog("2월"));
    await expect.poll(shown).toBe("2024-02-29");

    await userEvent.click(inDialog("2월, 월 고르기"));
    await userEvent.click(inDialog("12월"));
    await expect.poll(shown).toBe("2024-12-15");
  });

  test("바꾼 날이 막힌 날이면 칸은 그대로 두고 그 달만 보인다", async () => {
    const onValueChange = vi.fn();
    await render(
      <Birthday
        defaultValue="2020-03-12"
        onValueChange={onValueChange}
        isDateUnavailable={({ date }) => date === "2020-06-12"}
      />,
    );
    await openCalendar();

    await userEvent.click(inDialog("3월, 월 고르기"));
    await userEvent.click(inDialog("6월"));

    await expect.poll(calendarTitle).toBe("2020년 6월");
    expect(shown()).toBe("2020-03-12");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test('"weekend"로 막힌 날이 되면 칸은 그대로 두고 그 달만 보인다', async () => {
    const onValueChange = vi.fn();
    // 2020-06-13은 토요일이다.
    await render(
      <Birthday
        defaultValue="2020-03-13"
        onValueChange={onValueChange}
        isDateUnavailable="weekend"
      />,
    );
    await openCalendar();

    await userEvent.click(inDialog("3월, 월 고르기"));
    await userEvent.click(inDialog("6월"));

    await expect.poll(calendarTitle).toBe("2020년 6월");
    expect(shown()).toBe("2020-03-13");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test("칸 포커스로 열린 채 마우스로 해·달·날짜를 고르면 값이 들어가고 포커스는 칸으로 돌아온다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onValueChange={onValueChange} />);
    await focusSegment("일");
    await expect.poll(dialog).not.toBeNull();

    await userEvent.click(inDialog("2026년, 연도 고르기"));
    await expect.poll(calendarTitle).toBe("2020-2029");
    expect(dialog()).not.toBeNull();
    await userEvent.click(inDialog("다음 10년"));
    await userEvent.click(inDialog("2031"));
    await userEvent.click(inDialog("3월"));
    await expect.poll(calendarTitle).toBe("2031년 3월");
    expect(onValueChange.mock.calls).toEqual([["2031-12-04"], ["2031-03-04"]]);
    expect(shown()).toBe("2031-03-04");
    expect(dialog()).not.toBeNull();

    const day = [
      ...(dialog()?.querySelectorAll<HTMLElement>('[role="gridcell"] > div') ?? []),
    ].find((element) => !element.hidden && element.textContent === "15");
    await userEvent.click(day as HTMLElement);

    await expectClosed();
    expect(onValueChange).toHaveBeenLastCalledWith("2031-03-15");
    await expect.poll(() => group().contains(document.activeElement)).toBe(true);
    await userEvent.click(segment("일"));
    await expect.poll(dialog).not.toBeNull();
    await userEvent.keyboard("20");
    await expect.poll(() => onValueChange.mock.lastCall).toEqual(["2031-03-20"]);
  });

  test("칸 포커스로 열린 채 연도 화면에서 바깥을 누르면 닫힌다", async () => {
    await render(
      <div>
        <p data-testid="outside">바깥</p>
        <Birthday defaultValue="2026-12-04" />
      </div>,
    );
    await focusSegment("년");
    await expect.poll(dialog).not.toBeNull();
    await userEvent.click(inDialog("12월, 월 고르기"));
    await expect.poll(() => inDialog("2026년, 연도 고르기")).toBeTruthy();

    await userEvent.click(page.getByTestId("outside"));

    await expectClosed();
  });
});

describe("제어와 비제어", () => {
  function Controlled({ onValueChange }: { onValueChange: (value: string | null) => void }) {
    const [value, setValue] = useState<string | null>("2026-12-04");

    return (
      <div data-theme="light">
        <DatePicker
          aria-label="날짜"
          data-testid="group"
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <output data-testid="value">{value ?? "null"}</output>
        <Button onClick={() => setValue("2027-01-31")}>바꾸기</Button>
        <Button onClick={() => setValue(null)}>비우기</Button>
      </div>
    );
  }

  test("value를 바꾸면 칸이 따라 바뀌고, 입력하면 onValueChange로 알린다", async () => {
    const onValueChange = vi.fn();
    await render(<Controlled onValueChange={onValueChange} />);
    await expect.poll(shown).toBe("2026-12-04");

    await userEvent.click(page.getByRole("button", { name: "바꾸기" }));
    await expect.poll(shown).toBe("2027-01-31");
    await userEvent.click(page.getByRole("button", { name: "비우기" }));
    await expect.poll(shown).toBe("yyyy-MM-dd");
    expect(onValueChange).not.toHaveBeenCalled();

    await focusSegment("년");
    await userEvent.keyboard("2026");
    await userEvent.keyboard("12");
    await userEvent.keyboard("25");
    await expect.element(page.getByTestId("value")).toHaveTextContent("2026-12-25");
    // 일 칸에 2를 친 순간 세 칸이 모두 차 한 번, 5를 더 쳐 25일이 되며 한 번 더 부른다.
    expect(onValueChange.mock.calls).toEqual([["2026-12-02"], ["2026-12-25"]]);
  });

  test("제어 모드에서 연도·월 화면도 onValueChange로 알리고 value가 바뀌어야 칸이 바뀐다", async () => {
    const onValueChange = vi.fn();
    await render(<Controlled onValueChange={onValueChange} />);
    await openCalendar();

    const monthButton = [...(dialog()?.querySelectorAll("button") ?? [])].find(
      (element) => element.getAttribute("aria-label") === "12월, 월 고르기",
    );
    await userEvent.click(monthButton as HTMLElement);
    const june = [...(dialog()?.querySelectorAll<HTMLElement>('[role="button"]') ?? [])].find(
      (element) => element.textContent === "6월",
    );
    await userEvent.click(june as HTMLElement);

    await expect.poll(shown).toBe("2026-06-04");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-06-04");
    expect(page.getByTestId("value").element()).toHaveTextContent("2026-06-04");
  });

  test("제어 값이 바뀌지 않으면 달력에서 골라도 칸은 그대로다", async () => {
    const onValueChange = vi.fn();
    await render(
      <div data-theme="light">
        <DatePicker
          aria-label="날짜"
          data-testid="group"
          value="2026-12-04"
          onValueChange={onValueChange}
        />
      </div>,
    );
    await openCalendar();
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{Enter}");

    await expectClosed();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-05");
    expect(shown()).toBe("2026-12-04");
  });

  test("형식이 틀린 value는 빈 값으로 보고 경고한다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      await render(<Birthday value="2026-12-4" />);
      await expect.poll(shown).toBe("yyyy-MM-dd");
      expect(warn.mock.calls.some(([message]) => String(message).includes("2026-12-4"))).toBe(true);
    } finally {
      warn.mockRestore();
    }
  });
});

describe("폼", () => {
  test("name으로 ISO 값이 제출되고, reset하면 defaultValue로 돌아간다", async () => {
    const onSubmit = vi.fn();
    await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <Birthday defaultValue="2026-12-04" format="dd.MM.yyyy" />
        <Button type="submit">보내기</Button>
        <Button type="reset">되돌리기</Button>
      </form>,
    );
    await userEvent.click(page.getByRole("button", { name: "보내기" }));
    expect(onSubmit).toHaveBeenLastCalledWith({ birthday: "2026-12-04" });

    await focusSegment("일");
    await userEvent.keyboard("{ArrowUp}");
    await expect.poll(shown).toBe("05.12.2026");
    await closeWithEscape();
    await userEvent.click(page.getByRole("button", { name: "보내기" }));
    expect(onSubmit).toHaveBeenLastCalledWith({ birthday: "2026-12-05" });

    await userEvent.click(page.getByRole("button", { name: "되돌리기" }));
    await expect.poll(shown).toBe("04.12.2026");
    expect(hiddenInput().value).toBe("2026-12-04");
  });

  test("required면 빈 값 제출을 막고 첫 칸으로 포커스하며 오류 상태가 된다", async () => {
    const onSubmit = vi.fn();
    await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <Birthday required />
        <Button type="submit">보내기</Button>
      </form>,
    );
    expect(hiddenInput()).toHaveAttribute("required");

    await userEvent.click(page.getByRole("button", { name: "보내기" }));
    expect(onSubmit).not.toHaveBeenCalled();
    await expect.poll(() => document.activeElement).toBe(segment("년"));
    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
  });

  test("form 속성으로 폼 밖에서도 제출된다", async () => {
    await render(
      <div>
        <form id="outer-form" data-testid="form" />
        <Birthday defaultValue="2026-12-04" form="outer-form" />
      </div>,
    );
    const form = page.getByTestId("form").element() as HTMLFormElement;
    expect(new FormData(form).get("birthday")).toBe("2026-12-04");
  });
});

describe("Field", () => {
  test("group 없이 넣어도 Field label이 group의 이름이 되고, label을 누르면 첫 칸으로 포커스가 간다", async () => {
    await render(<Birthday />);
    const label = page.getByText("생일").element();

    await expect.poll(() => label.tagName).toBe("SPAN");
    expect(page.getByRole("group", { name: "생일" }).element()).toBe(group());
    await userEvent.click(label);
    await expect.poll(() => document.activeElement).toBe(segment("년"));
  });

  test("설명·오류가 group 설명으로 연결되고 오류 상태가 칸에 전해진다", async () => {
    await render(
      <div data-theme="light">
        <Field label="생일" description="태어난 날을 넣습니다." error="날짜를 넣으세요.">
          <DatePicker data-testid="group" />
        </Field>
      </div>,
    );
    await expect
      .element(page.getByRole("group", { name: "생일" }))
      .toHaveAccessibleDescription("태어난 날을 넣습니다. 날짜를 넣으세요.");
    expect(group()).toHaveAttribute("data-invalid", "");
    expect(group()).not.toHaveAttribute("aria-invalid");
    expect(segment("년")).toHaveAttribute("aria-invalid", "true");
  });

  test("Field 오류는 보이기만 하고 값이 있으면 폼 제출을 막지 않는다", async () => {
    const onSubmit = vi.fn();
    await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <Field label="생일" error="서버가 거절했습니다.">
          <DatePicker data-testid="group" name="birthday" defaultValue="2026-12-04" />
        </Field>
        <Button type="submit">보내기</Button>
      </form>,
    );
    expect(group()).toHaveAttribute("data-invalid", "");

    await userEvent.click(page.getByRole("button", { name: "보내기" }));
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ birthday: "2026-12-04" });
  });

  test("칸은 누르기 쉽게 24px 이상이다", async () => {
    await render(<Birthday defaultValue="2026-12-04" size="sm" />);
    for (const element of segments()) {
      const { width, height } = element.getBoundingClientRect();
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
    }
  });

  test("DatePicker에 준 invalid={false}가 Field 오류를 이긴다", async () => {
    await render(
      <Field label="생일" error="오류">
        <DatePicker data-testid="group" invalid={false} />
      </Field>,
    );
    expect(group()).not.toHaveAttribute("data-invalid");
  });

  test("Field disabled면 칸에 포커스가 가지 않고 아이콘도 흐려지며 제출되지 않는다", async () => {
    await render(
      <form data-testid="form">
        <Field label="생일" disabled>
          <DatePicker data-testid="group" name="birthday" defaultValue="2026-12-04" />
        </Field>
      </form>,
    );
    expect(group()).toHaveAttribute("data-disabled", "");
    expect(segments().every((element) => !element.hasAttribute("tabindex"))).toBe(true);
    // forced-colors는 칸 글자를 CanvasText로 바꾸고 svg의 color는 두어 비교하지 않는다.
    if (!matchMedia("(forced-colors: active)").matches) {
      expect(getComputedStyle(calendarIcon()).color).toBe(getComputedStyle(segment("일")).color);
    }
    const form = page.getByTestId("form").element() as HTMLFormElement;
    expect(new FormData(form).has("birthday")).toBe(false);
  });

  test("readOnly면 칸에 포커스는 가지만 바뀌지 않고, 달력은 열리지 않으며 제출된다", async () => {
    const onValueChange = vi.fn();
    await render(
      <form data-testid="form">
        <Birthday defaultValue="2026-12-04" readOnly onValueChange={onValueChange} />
      </form>,
    );
    await focusSegment("일");
    await userEvent.keyboard("{ArrowUp}");
    expect(shown()).toBe("2026-12-04");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(segment("일")).toHaveAttribute("aria-readonly", "true");
    expect(dialog()).toBeNull();
    const form = page.getByTestId("form").element() as HTMLFormElement;
    expect(new FormData(form).get("birthday")).toBe("2026-12-04");
  });

  test.each([
    ["sm", 32],
    ["md", 40],
    ["lg", 48],
  ] as const)(
    "size %s는 높이 %ipx이고 달력 아이콘이 오른쪽 끝 가운데에 있다",
    async (size, height) => {
      await render(<Birthday size={size} />);

      expect(group().getBoundingClientRect().height).toBe(height);
      const outer = group().getBoundingClientRect();
      const icon = calendarIcon().getBoundingClientRect();
      const [iconSize, inset] = ({ sm: [16, 9], md: [16, 13], lg: [20, 15] } as const)[size];
      expect(icon.width).toBe(iconSize);
      expect(outer.right - icon.right).toBeCloseTo(inset, 0);
      expect(icon.top + icon.height / 2).toBeCloseTo(outer.top + outer.height / 2, 0);
    },
  );
});

describe("기본 오류 문구", () => {
  /** Field 「생일」 안의 DatePicker. Field 루트에 `data-testid="field"`. */
  function Limited({
    error,
    noDefaultError,
    ...props
  }: Partial<DatePickerProps> & { error?: string; noDefaultError?: boolean }): ReactElement {
    return (
      <div data-theme="light">
        <Field
          label="생일"
          description="태어난 날"
          error={error}
          noDefaultError={noDefaultError}
          data-testid="field"
        >
          <DatePicker data-testid="group" defaultValue="2026-12-04" {...props} />
        </Field>
        <button type="button" data-testid="after">
          다음
        </button>
      </div>
    );
  }

  const field = (): HTMLElement => page.getByTestId("field").element() as HTMLElement;
  const errorText = (): string | undefined =>
    field().querySelector("p.text-danger")?.textContent ?? undefined;

  /** 일 칸(마지막 칸)을 위·아래 화살표로 `steps`만큼 옮기고 포커스를 밖으로 보낸다. */
  async function shiftDayAndLeave(steps: number): Promise<void> {
    const day = segments().at(-1) as HTMLElement;
    await userEvent.click(day);
    await expect.poll(() => document.activeElement).toBe(day);
    const key = steps > 0 ? "{ArrowUp}" : "{ArrowDown}";
    for (let index = 0; index < Math.abs(steps); index += 1) await userEvent.keyboard(key);
    await closeWithEscape();
    await userEvent.click(page.getByTestId("after"));
  }

  test("막힌 날을 쳐서 넣고 떠나면 Field에 기본 문구가 보이고 group 설명으로 연결된다", async () => {
    // 2026-12-04는 금요일이라 하루 뒤가 토요일이다.
    await render(<Limited isDateUnavailable="weekend" />);
    expect(errorText()).toBeUndefined();
    expect(field()).not.toHaveAttribute("data-invalid");

    await shiftDayAndLeave(1);
    await expect.poll(errorText).toBe("선택한 날짜를 사용할 수 없습니다.");
    expect(field()).toHaveAttribute("data-invalid", "");
    expect(group()).toHaveAttribute("data-invalid", "");
    await expect
      .element(page.getByRole("group", { name: "생일" }))
      // 앞에는 react-aria가 붙인 값 설명(「선택 일자: …」)이 온다.
      .toHaveAccessibleDescription(/태어난 날 선택한 날짜를 사용할 수 없습니다\.$/);
  });

  test("문구 언어는 DatePicker locale을 따른다", async () => {
    await render(<Limited isDateUnavailable="weekend" locale="en-US" />);
    await shiftDayAndLeave(1);
    await expect.poll(errorText).toBe("Selected date unavailable.");
  });

  test("min·max 밖이면 경계 날짜를 format대로 적은 문구가 보인다", async () => {
    await render(<Limited min="2026-12-03" format="dd.MM.yyyy" />);
    await shiftDayAndLeave(-2);
    await expect.poll(errorText).toBe("값은 03.12.2026 이후여야 합니다.");
  });

  test("max 밖이면 이전이어야 한다는 문구가 보인다", async () => {
    await render(<Limited max="2026-12-05" />);
    await shiftDayAndLeave(2);
    await expect.poll(errorText).toBe("값은 2026-12-05 이전이어야 합니다.");
  });

  test("값을 고치고 떠나면 문구와 오류 표시가 사라진다", async () => {
    await render(<Limited isDateUnavailable="weekend" />);
    await shiftDayAndLeave(1);
    await expect.poll(errorText).toBe("선택한 날짜를 사용할 수 없습니다.");

    await shiftDayAndLeave(-1);
    await expect.poll(errorText).toBeUndefined();
    expect(field()).not.toHaveAttribute("data-invalid");
    await expect
      .element(page.getByRole("group", { name: "생일" }))
      .toHaveAccessibleDescription(/태어난 날$/);
  });

  test("앱이 Field error를 주면 앱 문구만 보인다", async () => {
    await render(<Limited isDateUnavailable="weekend" error="주말은 쉽니다." />);
    await shiftDayAndLeave(1);
    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
    expect(field().querySelectorAll("p.text-danger")).toHaveLength(1);
    expect(errorText()).toBe("주말은 쉽니다.");
  });

  test("Field noDefaultError면 기본 문구는 숨고 오류 상태는 남는다", async () => {
    await render(<Limited isDateUnavailable="weekend" noDefaultError />);
    await shiftDayAndLeave(1);

    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
    expect(segment("일")).toHaveAttribute("aria-invalid", "true");
    expect(field()).toHaveAttribute("data-invalid", "");
    expect(errorText()).toBeUndefined();
    await expect
      .element(page.getByRole("group", { name: "생일" }))
      .toHaveAccessibleDescription(/태어난 날$/);
  });

  test("Field noDefaultError여도 앱 error는 보인다", async () => {
    await render(<Limited isDateUnavailable="weekend" noDefaultError error="주말은 쉽니다." />);
    await shiftDayAndLeave(1);

    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
    expect(errorText()).toBe("주말은 쉽니다.");
  });

  test("Field 밖에서는 오류 상태만 보인다", async () => {
    await render(
      <div data-theme="light">
        <DatePicker
          data-testid="group"
          aria-label="생일"
          defaultValue="2026-12-04"
          isDateUnavailable="weekend"
        />
        <button type="button" data-testid="after">
          다음
        </button>
      </div>,
    );
    await shiftDayAndLeave(1);
    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
    expect(document.querySelector("p.text-danger")).toBeNull();
  });

  test("required 빈 값 제출은 기본 문구를 만들지 않는다", async () => {
    await render(
      <form onSubmit={(event) => event.preventDefault()}>
        <Limited required defaultValue={undefined} />
        <Button type="submit">보내기</Button>
      </form>,
    );
    await userEvent.click(page.getByRole("button", { name: "보내기" }));
    await expect.poll(() => group().hasAttribute("data-invalid")).toBe(true);
    expect(errorText()).toBeUndefined();
  });
});

describe("포커스된 칸 모양", () => {
  const forcedColors = (): boolean => matchMedia("(forced-colors: active)").matches;

  /** CSS 값 하나를 실제로 계산한 결과. Token 변수를 계산값과 비교할 때 쓴다. */
  function resolve(property: "backgroundColor" | "color", value: string, theme: string): string {
    const probe = document.createElement("div");
    probe.dataset["theme"] = theme;
    probe.style.forcedColorAdjust = "none";
    probe.style[property] = value;
    document.body.append(probe);
    const resolved = getComputedStyle(probe)[property];
    probe.remove();

    return resolved;
  }

  test.each(["light", "dark"])("%s: 옅은 primary 바탕에 기본 글자색을 쓴다", async (theme) => {
    await render(
      <div data-theme={theme}>
        <DatePicker data-testid="group" aria-label="생일" defaultValue="2026-12-04" />
      </div>,
    );
    await focusSegment("일");
    if (forcedColors()) return;

    const style = getComputedStyle(segment("일"));
    expect(style.backgroundColor).toBe(
      resolve("backgroundColor", "var(--tide-bg-primary-subtle)", theme),
    );
    expect(style.color).toBe(resolve("color", "var(--tide-text-default)", theme));
  });

  test("값 끝에 깜빡이는 커서를 그린다. 비었으면 자리표시 앞에 둔다", async () => {
    await render(<Birthday defaultValue="2026-12-04" />);
    await focusSegment("일");

    const caret = getComputedStyle(segment("일"), "::after");
    expect(caret.content).toBe('""');
    expect(caret.width).toBe("1px");
    expect(caret.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      expect(caret.animationName).toBe("caret-blink");
    }
    expect(caret.order).toBe("0");
    // 포커스가 없는 칸에는 그리지 않는다.
    expect(getComputedStyle(segment("월"), "::after").content).toBe("none");

    await userEvent.keyboard("{Backspace}");
    await expect.poll(() => segment("일").hasAttribute("data-placeholder")).toBe(true);
    expect(document.activeElement).toBe(segment("일"));
    expect(getComputedStyle(segment("일"), "::after").order).toBe("-9999");
  });
});

describe("한글 IME", () => {
  test("칸에 조합 입력을 보내도 값이 깨지지 않는다", async () => {
    const onValueChange = vi.fn();
    await render(<Birthday defaultValue="2026-12-04" onValueChange={onValueChange} />);
    await focusSegment("일");

    await commands.imeCompose(["ㄱ", "가"], "가");

    await expect.poll(shown).toBe("2026-12-04");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(hiddenInput().value).toBe("2026-12-04");
  });
});

describe("서버 렌더", () => {
  test("서버 HTML과 hydration 첫 화면이 같고, 칸 순서와 이름이 브라우저 언어에 기대지 않는다", async () => {
    const app = <Birthday defaultValue="2026-12-04" format="dd.MM.yyyy" />;
    const container = document.createElement("div");
    container.innerHTML = renderToString(app);
    document.body.append(container);
    expect(container.querySelector('[data-testid="group"]')?.textContent).toBe("04.12.2026");

    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(container, app, { onRecoverableError }));
    try {
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(segment("일")).toHaveAccessibleName("일, 생일");
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });
});

describe("ref와 나머지 props", () => {
  test("ref·className·data 속성은 루트 group에 간다", async () => {
    let element: HTMLDivElement | null = null;
    await render(
      <DatePicker
        aria-label="날짜"
        data-testid="group"
        className="custom"
        ref={(node) => {
          element = node;
        }}
      />,
    );
    expect(element).toBe(group());
    expect(group()).toHaveAttribute("role", "group");
    expect(group()).toHaveClass("custom");
    expect(page.getByRole("group", { name: "날짜" }).element()).toBe(group());
  });

  test.each([
    ["값이 없으면", undefined],
    ["값이 있어도", "2026-12-04"],
  ])("%s ref.focus()는 첫 칸으로 포커스를 보낸다", async (_, defaultValue) => {
    let element: HTMLDivElement | null = null;
    await render(
      <Birthday
        defaultValue={defaultValue}
        ref={(node) => {
          element = node;
        }}
      />,
    );
    expect(element).toBe(group());

    act(() => (element as HTMLDivElement | null)?.focus());
    await expect.poll(() => document.activeElement).toBe(segment("년"));
  });

  test("prototype focus가 accessor인 환경에서도 ref.focus()만 바꾸고 다른 요소의 focus는 그대로다", async () => {
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus");
    let current = HTMLElement.prototype.focus;
    Object.defineProperty(HTMLElement.prototype, "focus", {
      configurable: true,
      get: () => current,
      set: (next: typeof current) => {
        current = next;
      },
    });
    try {
      let element: HTMLDivElement | null = null;
      await render(
        <Birthday
          ref={(node) => {
            element = node;
          }}
        />,
      );
      act(() => (element as HTMLDivElement | null)?.focus());
      await expect.poll(() => document.activeElement).toBe(segment("년"));

      act(() => (page.getByTestId("after").element() as HTMLElement).focus());
      expect(document.activeElement).toBe(page.getByTestId("after").element());
    } finally {
      if (original) Object.defineProperty(HTMLElement.prototype, "focus", original);
    }
  });
});
