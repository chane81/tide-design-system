import { useState, type ReactElement } from "react";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import type { DateUnavailableInfo } from "../DatePicker";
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
    const isDateUnavailable = vi.fn(({ date }: DateUnavailableInfo) => date === "2026-12-05");
    await render(<Harness isDateUnavailable={isDateUnavailable} autoFocus />);
    await expect.poll(focusedDay).toBe("4");

    expect(isDateUnavailable).toHaveBeenCalledWith({
      date: "2026-12-05",
      isWeekend: true,
      dayOfWeek: 6,
    });
    expect(day("5")).toHaveAttribute("data-unavailable");
    expect(day("5")).toHaveAttribute("aria-disabled", "true");

    await press("{ArrowRight}");
    await expect.poll(focusedDay).toBe("5");
    await press("{Enter}");
    await userEvent.click(day("5"), { force: true });
    expect(currentValue()).toBe("");
  });

  test.each([
    ["ko-KR", ["5", "6"]],
    ["ar-AE", ["4", "5"]],
  ])('"weekend"는 %s의 주말을 막는다', async (locale, weekend) => {
    await render(<Harness locale={locale} isDateUnavailable="weekend" />);

    const unavailable = ["3", "4", "5", "6", "7"].filter((label) =>
      day(label).hasAttribute("data-unavailable"),
    );
    expect(unavailable).toEqual(weekend);
  });

  test("막힌 날은 취소선으로 표시한다", async () => {
    await render(
      <Harness min="2026-12-03" isDateUnavailable={({ date }) => date === "2026-12-10"} />,
    );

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

  describe("연도·월 화면", () => {
    const button = (name: string | RegExp) => page.getByRole("button", { name, exact: true });
    const grid = (): HTMLElement => page.getByRole("grid").element() as HTMLElement;
    /** 연도·월 grid에서 보이는 글자로 칸 버튼을 찾는다. */
    const item = (label: string): HTMLElement => {
      const found = [...grid().querySelectorAll<HTMLElement>('[role="button"]')].find(
        (element) => element.textContent === label,
      );
      if (!found) throw new Error(`${label} 칸이 없다`);

      return found;
    };
    const labels = (): string[] =>
      [...grid().querySelectorAll('[role="button"]')].map((element) => element.textContent ?? "");

    test("제목의 연도·월은 각각 버튼이고 제목 글자는 그대로다", async () => {
      await render(<Harness />);

      expect(heading()).toBe("2026년 12월");
      await expect.element(button("2026년, 연도 고르기")).toHaveTextContent("2026년");
      await expect.element(button("12월, 월 고르기")).toHaveTextContent("12월");
    });

    test("en-US는 월 버튼이 앞이다", async () => {
      await render(<Harness locale="en-US" />);

      const names = [...document.querySelectorAll("h2 button")].map((element) =>
        element.getAttribute("aria-label"),
      );
      expect(names).toEqual(["December, 월 고르기", "2026, 연도 고르기"]);
    });

    test("연도 버튼은 10년 묶음과 앞뒤 해를 3열로 보이고 고른 해를 채운다", async () => {
      await render(<Harness value="2026-03-15" />);

      await button("2026년, 연도 고르기").click();

      await expect.poll(heading).toBe("2020-2029");
      expect(grid()).toHaveAccessibleName("연도, 2020-2029");
      expect(labels()).toEqual([
        "2019",
        "2020",
        "2021",
        "2022",
        "2023",
        "2024",
        "2025",
        "2026",
        "2027",
        "2028",
        "2029",
        "2030",
      ]);
      expect([...grid().querySelectorAll("tr")].map((row) => row.children.length)).toEqual([
        3, 3, 3, 3,
      ]);
      expect(item("2019")).toHaveAttribute("data-outside");
      expect(item("2030")).toHaveAttribute("data-outside");
      expect(item("2021")).not.toHaveAttribute("data-outside");
      // forced-colors는 글자를 CanvasText로 바꾼다. 묶음은 제목이 알려 준다.
      if (!matchMedia("(forced-colors: active)").matches) {
        expect(getComputedStyle(item("2019")).color).not.toBe(getComputedStyle(item("2021")).color);
      }
      expect(item("2026")).toHaveAttribute("data-selected");
      expect(item("2026").closest("td")).toHaveAttribute("aria-selected", "true");
      await expect.poll(focusedDay).toBe("2026");
    });

    test("칸은 24px 이상이고 칸 사이에 틈이 있으며 날짜 화면과 폭이 같다", async () => {
      await render(<Harness />);
      const dayWidth = page.getByRole("grid").element().getBoundingClientRect().width;

      await button("2026년, 연도 고르기").click();
      await expect.poll(heading).toBe("2020-2029");

      expect(grid().getBoundingClientRect().width).toBeCloseTo(dayWidth, 0);
      const first = item("2019").getBoundingClientRect();
      const second = item("2020").getBoundingClientRect();
      expect(first.width).toBeGreaterThanOrEqual(24);
      expect(first.height).toBeGreaterThanOrEqual(24);
      expect(second.left - first.right).toBeGreaterThanOrEqual(4);
    });

    test("이전·다음 10년 버튼으로 묶음을 옮긴다", async () => {
      await render(<Harness />);
      await button("2026년, 연도 고르기").click();

      await button("다음 10년").click();
      await expect.poll(heading).toBe("2030-2039");
      await button("이전 10년").click();
      await button("이전 10년").click();
      await expect.poll(heading).toBe("2010-2019");
    });

    test("값이 없으면 해를 고르면 그 해의 월 화면, 달을 고르면 그 달의 날짜 화면이고 값은 만들지 않는다", async () => {
      const onValueChange = vi.fn();
      await render(<Harness referenceDate="2026-12-15" onValueChange={onValueChange} />);
      await button("2026년, 연도 고르기").click();

      await userEvent.click(item("2028"));

      await expect.element(button("2028년, 연도 고르기")).toBeInTheDocument();
      expect(grid()).toHaveAccessibleName("월, 2028년");
      expect(labels()).toEqual([
        "1월",
        "2월",
        "3월",
        "4월",
        "5월",
        "6월",
        "7월",
        "8월",
        "9월",
        "10월",
        "11월",
        "12월",
      ]);
      await expect.poll(focusedDay).toBe("12월");
      expect(document.querySelector("[data-selected]")).toBeNull();

      await userEvent.click(item("3월"));

      await expect.poll(heading).toBe("2028년 3월");
      await expect.poll(focusedDay).toBe("15");
      expect(currentValue()).toBe("");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    test("값이 있으면 달을 고르면 값의 달만, 해를 고르면 값의 해만 바꾼다", async () => {
      const onValueChange = vi.fn();
      await render(<Harness value="2020-03-12" onValueChange={onValueChange} />);

      await button("3월, 월 고르기").click();
      await userEvent.click(item("6월"));

      await expect.poll(currentValue).toBe("2020-06-12");
      expect(onValueChange).toHaveBeenLastCalledWith("2020-06-12");
      await expect.poll(heading).toBe("2020년 6월");
      await expect.poll(focusedDay).toBe("12");

      await button("2020년, 연도 고르기").click();
      await userEvent.click(item("2024"));

      await expect.poll(currentValue).toBe("2024-06-12");
      await expect.element(button("2024년, 연도 고르기")).toBeInTheDocument();
      expect(item("6월")).toHaveAttribute("data-selected");
      await expect.poll(focusedDay).toBe("6월");

      await userEvent.click(item("6월"));

      await expect.poll(heading).toBe("2024년 6월");
      await expect.poll(focusedDay).toBe("12");
      expect(onValueChange).toHaveBeenCalledTimes(2);
    });

    test("일이 고른 달을 넘으면 그 달 끝날로 줄인다", async () => {
      await render(<Harness value="2024-01-31" />);

      await button("1월, 월 고르기").click();
      await userEvent.click(item("2월"));

      await expect.poll(currentValue).toBe("2024-02-29");
      await expect.poll(heading).toBe("2024년 2월");

      await button("2024년, 연도 고르기").click();
      await userEvent.click(item("2023"));

      await expect.poll(currentValue).toBe("2023-02-28");
    });

    test("바꾼 날이 min·max 밖이면 경계로 맞춘다", async () => {
      await render(<Harness value="2024-05-05" min="2024-03-10" max="2026-06-05" />);

      await button("5월, 월 고르기").click();
      await userEvent.click(item("3월"));
      await expect.poll(currentValue).toBe("2024-03-10");

      await button("2024년, 연도 고르기").click();
      await userEvent.click(item("2026"));
      await expect.poll(currentValue).toBe("2026-03-10");

      await userEvent.click(item("6월"));
      await expect.poll(currentValue).toBe("2026-06-05");
      await expect.poll(focusedDay).toBe("5");
    });

    test("바꾼 날이 막힌 날이면 값은 그대로 두고 그 달만 보인다", async () => {
      const onValueChange = vi.fn();
      await render(
        <Harness
          value="2020-03-12"
          onValueChange={onValueChange}
          isDateUnavailable={({ date }) => date === "2020-06-12"}
        />,
      );

      await button("3월, 월 고르기").click();
      await userEvent.click(item("6월"));

      await expect.poll(heading).toBe("2020년 6월");
      expect(currentValue()).toBe("2020-03-12");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    test("readOnly면 값은 그대로 두고 그 달만 보인다", async () => {
      const onValueChange = vi.fn();
      await render(<Harness readOnly value="2020-03-12" onValueChange={onValueChange} />);

      await button("3월, 월 고르기").click();
      await userEvent.click(item("6월"));
      await expect.poll(heading).toBe("2020년 6월");
      await button("2020년, 연도 고르기").click();
      await userEvent.click(item("2024"));
      await expect.element(button("2024년, 연도 고르기")).toBeInTheDocument();

      expect(currentValue()).toBe("2020-03-12");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    test("onPickerValueChange를 주면 연도·월 화면의 값은 그쪽으로 부른다", async () => {
      const onValueChange = vi.fn();
      const onPickerValueChange = vi.fn();
      await render(
        <I18nProvider locale="ko-KR">
          <Calendar
            value="2020-03-12"
            onValueChange={onValueChange}
            onPickerValueChange={onPickerValueChange}
          />
        </I18nProvider>,
      );

      await button("3월, 월 고르기").click();
      await userEvent.click(item("6월"));

      expect(onPickerValueChange).toHaveBeenCalledExactlyOnceWith("2020-06-12");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    test("월 버튼은 월 화면을 바로 열고 고른 달을 채운다. 제목 해 버튼은 연도 화면으로 간다", async () => {
      await render(<Harness value="2026-12-15" />);

      await button("12월, 월 고르기").click();

      await expect.element(button("2026년, 연도 고르기")).toBeInTheDocument();
      expect(item("12월")).toHaveAttribute("data-selected");
      await button("이전 해").click();
      await expect.element(button("2025년, 연도 고르기")).toBeInTheDocument();
      expect(document.querySelector("[data-selected]")).toBeNull();

      await button("2025년, 연도 고르기").click();
      await expect.poll(heading).toBe("2020-2029");
    });

    test("묶음 밖 흐린 해도 누르면 그 해의 월 화면으로 간다", async () => {
      await render(<Harness />);
      await button("2026년, 연도 고르기").click();

      await userEvent.click(item("2019"));

      await expect.element(button("2019년, 연도 고르기")).toBeInTheDocument();
    });

    test("min·max 밖의 해·달은 막히고 이전·다음 버튼도 막힌다", async () => {
      await render(<Harness referenceDate="2026-06-10" min="2024-03-10" max="2031-06-01" />);
      await button("2026년, 연도 고르기").click();

      expect(item("2023").closest("td")).toHaveAttribute("aria-disabled", "true");
      expect(item("2023")).toHaveAttribute("aria-disabled", "true");
      expect(getComputedStyle(item("2023")).textDecorationLine).toBe("line-through");
      expect(item("2024")).not.toHaveAttribute("aria-disabled");
      await expect.element(button("이전 10년")).toBeDisabled();
      await userEvent.click(item("2023"), { force: true });
      expect(heading()).toBe("2020-2029");

      await button("다음 10년").click();
      await expect.poll(heading).toBe("2030-2039");
      expect(item("2032")).toHaveAttribute("aria-disabled", "true");
      await expect.element(button("다음 10년")).toBeDisabled();
      await button("이전 10년").click();
      await expect.poll(heading).toBe("2020-2029");

      await userEvent.click(item("2024"));
      await expect.element(button("2024년, 연도 고르기")).toBeInTheDocument();
      expect(item("2월")).toHaveAttribute("aria-disabled", "true");
      expect(item("3월")).not.toHaveAttribute("aria-disabled");
      await expect.element(button("이전 해")).toBeDisabled();
      // 6월에서 들어왔으므로 6월에 포커스한다.
      await expect.poll(focusedDay).toBe("6월");
      await press("{Home}");
      await expect.poll(focusedDay).toBe("3월");
    });

    test("방향키로 칸을 옮기고 묶음을 넘으면 묶음이 바뀐다. Enter·Space로 고른다", async () => {
      await render(<Harness />);
      await button("2026년, 연도 고르기").click();
      await expect.poll(focusedDay).toBe("2026");

      await press("{ArrowRight}");
      await expect.poll(focusedDay).toBe("2027");
      await press("{ArrowDown}");
      await expect.poll(focusedDay).toBe("2030");
      expect(heading()).toBe("2030-2039");
      await press("{ArrowUp}");
      await expect.poll(focusedDay).toBe("2027");
      await press("{PageDown}");
      await expect.poll(focusedDay).toBe("2037");
      await press("{PageUp}");
      await expect.poll(focusedDay).toBe("2027");
      await press("{End}");
      await expect.poll(focusedDay).toBe("2029");

      await press("{Enter}");
      await expect.element(button("2029년, 연도 고르기")).toBeInTheDocument();
      await expect.poll(focusedDay).toBe("12월");
      await press("{ArrowLeft}");
      await expect.poll(focusedDay).toBe("11월");
      await press(" ");

      await expect.poll(heading).toBe("2029년 11월");
      await expect.poll(focusedDay).toBe("4");
      expect(currentValue()).toBe("");
    });

    test("Esc는 날짜 화면으로 돌아가고 보이는 달은 그대로다", async () => {
      await render(<Harness />);
      await button("12월, 월 고르기").click();
      await expect.poll(focusedDay).toBe("12월");
      await press("{ArrowRight}");

      await press("{Escape}");

      await expect.poll(heading).toBe("2026년 12월");
      await expect.poll(focusedDay).toBe("4");
    });

    test("열린 채 값이 바뀌면 날짜 화면으로 돌아간다", async () => {
      function Typing(): ReactElement {
        const [value, setValue] = useState<string | null>(null);

        return (
          <I18nProvider locale="ko-KR">
            <Calendar referenceDate="2026-12-04" value={value} onValueChange={setValue} />
            <button type="button" onClick={() => setValue("2027-05-01")}>
              입력
            </button>
          </I18nProvider>
        );
      }
      await render(<Typing />);
      await button("2026년, 연도 고르기").click();
      await expect.poll(heading).toBe("2020-2029");

      await page.getByRole("button", { name: "입력" }).click();

      await expect.poll(heading).toBe("2027년 5월");
    });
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
