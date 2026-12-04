import { useState, type ReactElement } from "react";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import { Calendar, type CalendarProps } from "./Calendar";

interface HarnessProps extends Partial<CalendarProps> {
  locale?: string;
}

function Harness({
  locale = "ko-KR",
  value: initial = null,
  onValueChange,
  ...props
}: HarnessProps): ReactElement {
  const [value, setValue] = useState(initial);

  return (
    <I18nProvider locale={locale}>
      <div data-theme="light">
        <Calendar
          referenceDate="2026-12-04"
          {...props}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange?.(next);
          }}
        />
        <output data-testid="value">{value ?? ""}</output>
      </div>
    </I18nProvider>
  );
}

const heading = (): string => page.getByRole("heading").element().textContent ?? "";
const focusedDay = (): string => document.activeElement?.textContent ?? "";
const currentValue = (): string => page.getByTestId("value").element().textContent ?? "";

/** 보이는 달에서 날짜 숫자로 버튼을 찾는다. 숨은 앞뒤 달 칸은 건너뛴다. */
function day(label: string): HTMLElement {
  const found = [...document.querySelectorAll<HTMLElement>('td [role="button"]')].find(
    (button) => !button.hidden && button.textContent === label,
  );
  if (!found) throw new Error(`${label}일 칸이 없다`);

  return found;
}

/** 첫 주 줄에서 그 달 1일이 몇 번째 칸인지. */
function firstDayColumn(): number {
  const cells = [...document.querySelectorAll("tbody tr:first-child td")];

  return cells.findIndex((cell) => {
    const button = cell.querySelector<HTMLElement>('[role="button"]');

    return button !== null && !button.hidden && button.textContent === "1";
  });
}

async function press(key: string): Promise<void> {
  await userEvent.keyboard(key);
}

describe("Calendar", () => {
  test("제목과 일요일부터 시작하는 요일 머리를 그린다", async () => {
    await render(<Harness />);

    expect(heading()).toBe("2026년 12월");
    const weekdays = [...document.querySelectorAll("thead th")].map((th) => th.textContent);
    expect(weekdays).toEqual(["일", "월", "화", "수", "목", "금", "토"]);
    // 2026-12-01은 화요일이다.
    expect(firstDayColumn()).toBe(2);
  });

  test("날짜 칸 이름은 보이는 숫자로 시작한다(음성 명령 「15」로 누를 수 있다)", async () => {
    await render(<Harness />);
    expect(day("15")).toHaveAccessibleName(/^15, (오늘, )?2026년 12월 15일 화요일/);
  });

  test("이름에 보이는 숫자가 낱말로 있으면(en-US) 앞에 붙이지 않는다", async () => {
    await render(<Harness locale="en-US" />);
    expect(day("15")).toHaveAccessibleName(/^(Today, )?Tuesday, December 15, 2026/);
  });

  test("ko-KR-u-fw-mon이면 월요일부터 시작한다", async () => {
    await render(<Harness locale="ko-KR-u-fw-mon" />);

    const weekdays = [...document.querySelectorAll("thead th")].map((th) => th.textContent);
    expect(weekdays).toEqual(["월", "화", "수", "목", "금", "토", "일"]);
    expect(firstDayColumn()).toBe(1);
  });

  test("값이 있으면 기준일 대신 그 날의 달을 보인다", async () => {
    await render(<Harness value="2027-03-15" autoFocus />);

    expect(heading()).toBe("2027년 3월");
    await expect.poll(focusedDay).toBe("15");
    expect(day("15")).toHaveAttribute("data-selected");
  });

  test("화살표 키는 하루·한 주씩 포커스를 옮긴다", async () => {
    await render(<Harness autoFocus />);
    await expect.poll(focusedDay).toBe("4");

    await press("{ArrowRight}");
    await expect.poll(focusedDay).toBe("5");
    await press("{ArrowDown}");
    await expect.poll(focusedDay).toBe("12");
    await press("{ArrowLeft}");
    await expect.poll(focusedDay).toBe("11");
    await press("{ArrowUp}");
    await expect.poll(focusedDay).toBe("4");
  });

  test("달 끝에서 화살표로 넘어가면 달이 바뀐다", async () => {
    await render(<Harness referenceDate="2026-12-31" autoFocus />);
    await expect.poll(focusedDay).toBe("31");

    await press("{ArrowRight}");
    await expect.poll(heading).toBe("2027년 1월");
    expect(focusedDay()).toBe("1");
  });

  test("PageUp/PageDown은 달, Shift와 함께면 해를 옮긴다", async () => {
    await render(<Harness autoFocus />);
    await expect.poll(focusedDay).toBe("4");

    await press("{PageDown}");
    await expect.poll(heading).toBe("2027년 1월");
    expect(focusedDay()).toBe("4");
    await press("{PageUp}");
    await expect.poll(heading).toBe("2026년 12월");

    await press("{Shift>}{PageDown}{/Shift}");
    await expect.poll(heading).toBe("2027년 12월");
    expect(focusedDay()).toBe("4");
    await press("{Shift>}{PageUp}{/Shift}");
    await expect.poll(heading).toBe("2026년 12월");
  });

  test("Home/End는 그 달의 첫날·마지막 날로 간다", async () => {
    await render(<Harness autoFocus />);
    await expect.poll(focusedDay).toBe("4");

    await press("{End}");
    await expect.poll(focusedDay).toBe("31");
    await press("{Home}");
    await expect.poll(focusedDay).toBe("1");
    expect(heading()).toBe("2026년 12월");
  });

  test("이전·다음 달 버튼으로 달을 옮긴다", async () => {
    await render(<Harness />);

    await page.getByRole("button", { name: "다음" }).click();
    await expect.poll(heading).toBe("2027년 1월");
    await page.getByRole("button", { name: "이전" }).click();
    await page.getByRole("button", { name: "이전" }).click();
    await expect.poll(heading).toBe("2026년 11월");
  });

  test("Enter로 고르면 ISO 문자열 값이 바뀐다", async () => {
    const onValueChange = vi.fn();
    await render(<Harness autoFocus onValueChange={onValueChange} />);
    await expect.poll(focusedDay).toBe("4");

    await press("{ArrowRight}");
    await expect.poll(focusedDay).toBe("5");
    await press("{Enter}");

    await expect.poll(currentValue).toBe("2026-12-05");
    expect(onValueChange).toHaveBeenCalledWith("2026-12-05");
    expect(day("5")).toHaveAttribute("data-selected");
    expect(day("5").closest("td")).toHaveAttribute("aria-selected", "true");
  });

  test("한 자리 월·일도 0을 채워 넘긴다", async () => {
    await render(<Harness referenceDate="2027-03-01" />);

    await userEvent.click(day("9"));
    await expect.poll(currentValue).toBe("2027-03-09");
  });

  test("min·max 밖 날짜는 막히고 포커스도 가지 않는다", async () => {
    await render(<Harness min="2026-12-03" max="2026-12-20" autoFocus />);
    await expect.poll(focusedDay).toBe("4");

    const before = day("2");
    expect(before).toHaveAttribute("aria-disabled", "true");
    expect(before).toHaveAttribute("data-disabled");
    expect(day("21")).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(before, { force: true });
    expect(currentValue()).toBe("");

    await press("{ArrowLeft}");
    await expect.poll(focusedDay).toBe("3");
    await press("{ArrowLeft}");
    await press("{ArrowLeft}");
    expect(focusedDay()).toBe("3");
    await press("{Enter}");
    await expect.poll(currentValue).toBe("2026-12-03");
  });

  test("min이 있는 달에서는 이전 달 버튼이 막힌다", async () => {
    await render(<Harness min="2026-12-03" />);

    await expect.element(page.getByRole("button", { name: "이전" })).toBeDisabled();
    await expect.element(page.getByRole("button", { name: "다음" })).toBeEnabled();
  });

  test("isDateUnavailable 날짜는 포커스는 가지만 고를 수 없다", async () => {
    const isDateUnavailable = vi.fn((date: string) => date === "2026-12-05");
    await render(<Harness isDateUnavailable={isDateUnavailable} autoFocus />);
    await expect.poll(focusedDay).toBe("4");

    expect(isDateUnavailable).toHaveBeenCalledWith("2026-12-05");
    expect(day("5")).toHaveAttribute("data-unavailable");
    expect(day("5")).toHaveAttribute("aria-disabled", "true");

    await press("{ArrowRight}");
    await expect.poll(focusedDay).toBe("5");
    await press("{Enter}");
    await userEvent.click(day("5"), { force: true });
    expect(currentValue()).toBe("");
  });

  test("막힌 날은 취소선으로 표시한다", async () => {
    await render(<Harness min="2026-12-03" isDateUnavailable={(date) => date === "2026-12-10"} />);

    expect(getComputedStyle(day("2")).textDecorationLine).toBe("line-through");
    expect(getComputedStyle(day("10")).textDecorationLine).toBe("line-through");
    expect(getComputedStyle(day("11")).textDecorationLine).toBe("none");
  });

  test("보이는 달 밖의 날짜는 숨긴다", async () => {
    await render(<Harness />);

    const hidden = [...document.querySelectorAll<HTMLElement>('td [role="button"]')].filter(
      (button) => button.hidden,
    );
    // 2026-11-29·30과 2027-01-01·02가 앞뒤 칸이다.
    expect(hidden).toHaveLength(4);
    for (const button of hidden) expect(getComputedStyle(button).display).toBe("none");
  });

  describe("오늘 표시", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    test("오늘 날짜만 굵게 점과 함께 표시한다", async () => {
      vi.setSystemTime(new Date(2026, 11, 15, 12));
      await render(<Harness referenceDate={undefined} />);

      expect(heading()).toBe("2026년 12월");
      const today = day("15");
      expect(today).toHaveAttribute("data-today");
      expect(Number(getComputedStyle(today).fontWeight)).toBeGreaterThanOrEqual(600);
      expect(getComputedStyle(today, "::after").content).not.toBe("none");
      expect(document.querySelectorAll("[data-today]")).toHaveLength(1);
      expect(day("14")).not.toHaveAttribute("data-today");
    });
  });
});
