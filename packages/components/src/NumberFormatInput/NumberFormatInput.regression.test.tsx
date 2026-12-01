import { useState, type ReactElement } from "react";
import { afterEach, describe, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import { NumberFormatInput, type NumberFormatInputProps } from "./NumberFormatInput";

type Change = Parameters<NonNullable<NumberFormatInputProps["onValueChange"]>>[0];
interface Emit extends Change {
  /** 콜백을 부른 순간의 화면 글자 */
  shown: string;
}

const textbox = () => page.getByRole("textbox", { name: "금액" });
const input = () => textbox().element() as HTMLInputElement;

/** 부모가 받은 값을 그대로 돌려주는 제어 입력. 숫자 모드는 세 자리씩 묶는다. `delay`를 주면 그만큼 늦게 돌려준다. */
function Echo({
  emits,
  initial = null,
  delay = 0,
  ...props
}: Omit<NumberFormatInputProps, "value" | "onValueChange"> & {
  emits: Emit[];
  initial?: number | string | null;
  delay?: number;
}): ReactElement {
  const [value, setValue] = useState(initial);
  const isMask = props.mask !== undefined;

  return (
    <NumberFormatInput
      {...({
        ...(isMask ? {} : { groupStyle: 3 }),
        ...props,
        "aria-label": "금액",
        value,
        onValueChange: (change: Change) => {
          emits.push({ ...change, shown: input().value });
          const next = isMask ? change.digits : change.value;
          if (delay) setTimeout(() => setValue(next), delay);
          else setValue(next);
        },
        // 패턴 모드는 문자열 value를 받는다. 이 도우미는 두 모드를 함께 쓴다.
      } as NumberFormatInputProps)}
    />
  );
}

type ParentValue = number | string | null;

/** 버튼을 누르면 값을 `outside`로 바꾸는 부모. `held`를 주면 돌려줄 값을 쌓아 두고 테스트가 하나씩 돌려준다. */
function ResetParent({
  outside,
  held,
  store = (next) => next,
  initial = null,
  mask,
}: {
  outside: ParentValue;
  held?: (() => void)[] | undefined;
  store?: ((next: ParentValue, previous: ParentValue) => ParentValue) | undefined;
  initial?: ParentValue;
  mask?: string | undefined;
}): ReactElement {
  const [value, setValue] = useState(initial);

  return (
    <>
      <NumberFormatInput
        {...({
          "aria-label": "금액",
          mask,
          ...(mask === undefined ? { groupStyle: 3 } : {}),
          value,
          onValueChange: (change: Change) => {
            const next = mask === undefined ? change.value : change.digits;
            const update = () => setValue((previous) => store(next, previous));
            if (held) held.push(update);
            else update();
          },
        } as NumberFormatInputProps)}
      />
      <button type="button" onClick={() => setValue(outside)}>
        바깥에서 바꾸기
      </button>
      <output data-testid="parent">{JSON.stringify(value)}</output>
    </>
  );
}

const changeOutside = () => userEvent.click(page.getByRole("button", { name: "바깥에서 바꾸기" }));
const expectParent = (value: ParentValue) =>
  expect.element(page.getByTestId("parent")).toHaveTextContent(JSON.stringify(value));

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

/** keydown의 키 이름을 지운다(일부 Android 키보드의 keyCode 229 흉내). */
function hideKeyNames(): void {
  const listener = (event: KeyboardEvent): void => {
    Object.defineProperty(event, "key", { value: "Unidentified" });
    Object.defineProperty(event, "keyCode", { value: 229 });
  };
  window.addEventListener("keydown", listener, true);
  cleanups.push(() => window.removeEventListener("keydown", listener, true));
}

/** beforeinput을 취소해도 입력되게 한다. `ignored`는 취소가 무시되고, `uncancelable`은 처음부터 취소할 수 없다. */
function breakCancel(mode: "ignored" | "uncancelable"): void {
  const listener = (event: Event): void => {
    if (mode === "uncancelable") Object.defineProperty(event, "cancelable", { value: false });
    Object.defineProperty(event, "preventDefault", {
      value: () => {
        if (mode === "ignored") {
          Object.defineProperty(event, "defaultPrevented", { value: true, configurable: true });
        }
      },
    });
  };
  window.addEventListener("beforeinput", listener, true);
  cleanups.push(() => window.removeEventListener("beforeinput", listener, true));
}

/** 50ms 이하 타이머와 rAF를 붙잡아 둔다. 실행한 개수를 돌려주는 함수를 준다. */
function holdTimers(): () => number {
  const held: (() => void)[] = [];
  const { setTimeout: originalTimeout, requestAnimationFrame: originalFrame } = window;
  window.setTimeout = ((handler: () => void, delay = 0, ...args: unknown[]) => {
    if (delay > 50) return originalTimeout(handler, delay, ...args);
    held.push(() => handler());

    return 0;
  }) as typeof window.setTimeout;
  window.requestAnimationFrame = (callback) => {
    held.push(() => callback(performance.now()));

    return 0;
  };
  cleanups.push(() => {
    window.setTimeout = originalTimeout;
    window.requestAnimationFrame = originalFrame;
  });

  return () => {
    const count = held.length;
    for (const run of held.splice(0)) run();

    return count;
  };
}

async function typeAt(position: number | readonly [number, number], keys: string): Promise<void> {
  await userEvent.click(textbox());
  const [from, to] = typeof position === "number" ? [position, position] : position;
  input().setSelectionRange(from, to);
  if (keys) await userEvent.keyboard(keys);
}

describe("늦게 실행되는 타이머", () => {
  test.each([
    {
      name: "새 소수 3.14159(fixed)",
      props: { decimalPlaces: 2, fixedDecimalPlaces: true },
      initial: null,
      at: 0,
      keys: "3.14159",
      want: "3.14",
    },
    {
      name: "12|.34에 5.9",
      props: { decimalPlaces: 2 },
      initial: 12.34,
      at: 2,
      keys: "5.9",
      want: "125.93",
    },
    {
      name: "1 2 ← 9(정수)",
      props: { decimalPlaces: 0 },
      initial: null,
      at: 0,
      keys: "12{ArrowLeft}9",
      want: "192",
    },
    {
      name: "1 2 ← 9(패턴)",
      props: { mask: "####-####" },
      initial: "",
      at: 0,
      keys: "12{ArrowLeft}9",
      want: "192",
    },
  ])(
    "$name: 타이머·rAF가 모두 늦게 실행돼도 값이 그대로다",
    async ({ props, initial, at, keys, want }) => {
      const emits: Emit[] = [];
      await render(<Echo emits={emits} initial={initial} {...(props as NumberFormatInputProps)} />);
      await userEvent.click(textbox());
      const flush = holdTimers();
      input().setSelectionRange(at, at);
      await userEvent.keyboard(keys);
      flush();
      await expect.element(textbox()).toHaveValue(want);
      expect(emits.at(-1)?.formattedValue).toBe(want);
    },
  );
});

describe("점 중복", () => {
  const modes = [
    ["실제 키", () => {}],
    ["keyCode 229", hideKeyNames],
    ["취소가 무시되는 beforeinput", () => (hideKeyNames(), breakCancel("ignored"))],
    ["취소할 수 없는 beforeinput", () => (hideKeyNames(), breakCancel("uncancelable"))],
  ] as const;
  const cases = [
    { name: "점이 없으면 넣는다", initial: 12, at: 2, want: "12.", caret: [3, 3], emits: 1 },
    {
      name: "기존 점 바로 앞이면 커서만 옮긴다",
      initial: 12.34,
      at: 2,
      want: "12.34",
      caret: [3, 3],
      emits: 0,
    },
    {
      name: "다른 위치면 그대로 둔다",
      initial: 12.34,
      at: 1,
      want: "12.34",
      caret: [1, 1],
      emits: 0,
    },
    {
      name: "맨 앞이면 그대로 둔다",
      initial: 12.34,
      at: 0,
      want: "12.34",
      caret: [0, 0],
      emits: 0,
    },
    {
      name: "소수 쪽이면 그대로 둔다",
      initial: 12.34,
      at: 4,
      want: "12.34",
      caret: [4, 4],
      emits: 0,
    },
    {
      name: "선택에 점이 있으면 바꾼다",
      initial: 12.34,
      at: [1, 4],
      want: "1.4",
      caret: [2, 2],
      emits: 1,
    },
    {
      name: "선택에 점이 없으면 값과 선택을 그대로 둔다",
      initial: 12.34,
      at: [0, 2],
      want: "12.34",
      caret: [0, 2],
      emits: 0,
    },
  ] as const;

  for (const [mode, setup] of modes) {
    test.each(cases)(`${mode}: $name`, async ({ initial, at, want, caret, emits: count }) => {
      const emits: Emit[] = [];
      await render(<Echo emits={emits} initial={initial} decimalPlaces={2} />);
      setup();
      await typeAt(at, ".");
      await expect.element(textbox()).toHaveValue(want);
      expect([input().selectionStart, input().selectionEnd]).toEqual(caret);
      expect(emits).toHaveLength(count);
    });
  }

  test("decimalPlaces 0이면 점을 받지 않는다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={12} decimalPlaces={0} />);
    await typeAt(1, ".");
    await expect.element(textbox()).toHaveValue("12");
    expect(emits).toHaveLength(0);
  });

  test("locale 소수점에도 같은 규칙을 쓰고, 묶음 구분자 점은 소수점으로 보지 않는다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={1234.56} decimalPlaces={2} locale="de-DE" />);
    await typeAt(1, ",");
    await expect.element(textbox()).toHaveValue("1.234,56");
    await typeAt(3, ".");
    await expect.element(textbox()).toHaveValue("1.234,56");
    expect(emits).toHaveLength(0);
  });

  test("suffix 안의 점은 소수점으로 보지 않는다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={12} decimalPlaces={2} suffix=" U.S." />);
    await typeAt(2, ".");
    await expect.element(textbox()).toHaveValue("12. U.S.");
  });
});

describe("취소할 수 없는 입력", () => {
  test.each(["ignored", "uncancelable"] as const)(
    "%s: 숫자와 삭제가 일반 입력과 같다",
    async (mode) => {
      const emits: Emit[] = [];
      await render(<Echo emits={emits} initial={1234} />);
      hideKeyNames();
      breakCancel(mode);
      await typeAt(1, "9");
      await expect.element(textbox()).toHaveValue("19,234");
      expect(input().selectionStart).toBe(2);
      await userEvent.keyboard("a");
      await expect.element(textbox()).toHaveValue("19,234");
      await typeAt(2, "{Backspace}");
      await expect.element(textbox()).toHaveValue("1,234");
      expect(emits.map((emit) => emit.digits)).toEqual(["19234", "1234"]);
    },
  );

  test.each(["ignored", "uncancelable"] as const)(
    "%s: fixed 소수점은 Backspace·Delete로 지워지지 않는다(#797)",
    async (mode) => {
      const emits: Emit[] = [];
      await render(<Echo emits={emits} initial={12.34} decimalPlaces={2} fixedDecimalPlaces />);
      hideKeyNames();
      breakCancel(mode);
      await typeAt(3, "{Backspace}");
      await expect.element(textbox()).toHaveValue("12.34");
      await typeAt(2, "{Delete}");
      await expect.element(textbox()).toHaveValue("12.34");
      expect(emits).toHaveLength(0);
    },
  );
});

describe("prefix·suffix와 부호", () => {
  test.each([
    { prefix: "₩", arrow: "{ArrowLeft}", want: "₩9,123" },
    { prefix: "US$", arrow: "{ArrowRight}", want: "US$1,239" },
    { prefix: "US$", arrow: "{ArrowLeft}", want: "US$9,123" },
  ])(
    "전체 선택 뒤 화살표로 선택을 풀고 친 숫자가 값을 지우지 않는다(#899): $prefix $arrow",
    async ({ prefix, arrow, want }) => {
      const emits: Emit[] = [];
      await render(<Echo emits={emits} prefix={prefix} />);
      await userEvent.click(textbox());
      await userEvent.keyboard(`123{ControlOrMeta>}a{/ControlOrMeta}${arrow}9`);
      await expect.element(textbox()).toHaveValue(want);
    },
  );

  test("숫자 뒤의 -는 무시하고 숫자 순서가 바뀌지 않는다(#900)", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} allowNegative suffix="kg" />);
    await userEvent.click(textbox());
    await userEvent.keyboard("5-1");
    await expect.element(textbox()).toHaveValue("51kg");
    await typeAt(0, "-");
    await expect.element(textbox()).toHaveValue("-51kg");
    expect(emits.at(-1)).toMatchObject({ value: -51, digits: "-51" });
  });

  test("-만 친 상태의 value는 null이고, blur 뒤에도 -가 남으며 콜백을 더 부르지 않는다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} allowNegative />);
    await userEvent.click(textbox());
    await userEvent.keyboard("-");
    await userEvent.tab();
    await expect.element(textbox()).toHaveValue("-");
    expect(emits).toEqual([{ value: null, formattedValue: "-", digits: "-", shown: "-" }]);
  });

  test("blur 때 고친 값은 화면을 바꾼 뒤에 알린다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} decimalPlaces={2} />);
    await userEvent.click(textbox());
    await userEvent.keyboard("007");
    await userEvent.tab();
    await expect.element(textbox()).toHaveValue("7");
    for (const emit of emits) expect(emit.formattedValue).toBe(emit.shown);
    expect(emits.at(-1)).toMatchObject({ value: 7, formattedValue: "7" });
  });
});

describe("조합 입력", () => {
  test("숫자를 한 글자씩 조합하면 커서 자리에 들어가고 확정할 때만 알린다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={1234} />);
    await typeAt(1, "");
    await commands.imeCompose(["9"]);
    expect(emits).toHaveLength(0);
    await commands.imeCompose([], "9");
    await expect.element(textbox()).toHaveValue("19,234");
    expect(input().selectionStart).toBe(2);
    expect(emits.map((emit) => emit.formattedValue)).toEqual(["19,234"]);
  });

  test("fixed에서 한 글자씩 조합한 3.14가 중간 값 없이 맞게 들어간다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} decimalPlaces={2} fixedDecimalPlaces />);
    await userEvent.click(textbox());
    for (const char of "3.14") await commands.imeCompose([char], char);
    await expect.element(textbox()).toHaveValue("3.14");
    expect(emits.map((emit) => emit.digits)).toEqual(["3.00", "3.10", "3.14"]);
    for (const emit of emits) expect(emit.formattedValue).toBe(emit.shown);
  });

  test("선택 범위에 조합한 숫자는 선택을 바꾸고, 조합을 취소하면 선택했던 값을 지킨다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={123} />);
    await typeAt([0, 2], "");
    await commands.imeCompose(["9"]);
    await commands.imeCompose([""]);
    await expect.element(textbox()).toHaveValue("123");
    input().setSelectionRange(0, 2);
    await commands.imeCompose(["9"], "9");
    await expect.element(textbox()).toHaveValue("93");
    expect(emits.map((emit) => emit.digits)).toEqual(["93"]);
  });

  test("한글은 커서를 옮기지 않고 사라지며, 이어 친 숫자는 알린다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={12} />);
    await typeAt(1, "");
    await commands.imeCompose(["ㅎ", "하", "한"], "한");
    await expect.element(textbox()).toHaveValue("12");
    expect(input().selectionStart).toBe(1);
    await userEvent.keyboard("9");
    await expect.element(textbox()).toHaveValue("192");
    expect(emits.map((emit) => emit.digits)).toEqual(["192"]);
  });

  test("조합으로 들어온 점에도 점 중복 규칙을 쓴다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={12.34} decimalPlaces={2} />);
    await typeAt(1, "");
    await commands.imeCompose(["."], ".");
    await expect.element(textbox()).toHaveValue("12.34");
    input().setSelectionRange(0, 2);
    await commands.imeCompose(["."], ".");
    await expect.element(textbox()).toHaveValue("12.34");
    expect(emits).toHaveLength(0);
  });
});

describe("제어·비제어", () => {
  test("부모가 값을 늦게 돌려줘도 친 글자를 지우지 않는다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} delay={60} />);
    await userEvent.click(textbox());
    await userEvent.keyboard("1234");
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect.element(textbox()).toHaveValue("1,234");
    expect(emits.map((emit) => emit.digits)).toEqual(["1", "12", "123", "1234"]);
  });

  test.each([
    { name: "5를 지우고 7을 친 뒤 초기화", keys: "5{Backspace}7", outside: null, want: "" },
    { name: "123을 친 뒤 앞서 보낸 12", keys: "123", outside: 12, want: "12" },
    { name: "123을 친 뒤 보낸 적 없는 99", keys: "123", outside: 99, want: "99" },
    {
      name: "같은 값을 두 번 보낸 뒤(1 → 12 → 1) 12",
      keys: "12{Backspace}",
      outside: 12,
      want: "12",
    },
    { name: "1.처럼 value가 그대로인 글자를 친 뒤 초기화", keys: "1.", outside: null, want: "" },
    { name: "1 → 1. → 1.5 뒤 1", keys: "1.5", outside: 1, want: "1" },
    { name: "1 → 1. → 1 → 12 뒤 1", keys: "1.{Backspace}2", outside: 1, want: "1" },
  ])("부모가 나중에 바꾼 값을 화면에 반영한다: $name", async ({ keys, outside, want }) => {
    await render(<ResetParent outside={outside} />);
    await userEvent.click(textbox());
    await userEvent.keyboard(keys);
    await changeOutside();
    await expectParent(outside);
    await expect.element(textbox()).toHaveValue(want);
  });

  test.each([
    { name: "5를 지우고 7을 친 뒤 초기화", keys: "5{Backspace}7", outside: "", want: "" },
    { name: "012를 친 뒤 앞서 보낸 01", keys: "012", outside: "01", want: "01" },
  ])(
    "digits를 저장하는 패턴 모드도 나중에 바꾼 값을 반영한다: $name",
    async ({ keys, outside, want }) => {
      await render(<ResetParent mask="#### ####" initial="" outside={outside} />);
      await userEvent.click(textbox());
      await userEvent.keyboard(keys);
      await changeOutside();
      await expectParent(outside);
      await expect.element(textbox()).toHaveValue(want);
    },
  );

  test.each([
    {
      name: "100 넘는 값을 거부한 뒤 앞서 받은 10",
      store: (next: ParentValue, previous: ParentValue) => (Number(next) > 100 ? previous : next),
      keys: "1001",
      outside: 10,
      typed: "1,001",
      want: "10",
    },
    {
      name: "100으로 자른 뒤 앞서 받은 12",
      store: (next: ParentValue) => (Number(next) > 100 ? 100 : next),
      keys: "123",
      outside: 12,
      typed: "100",
      want: "12",
    },
    {
      name: "거부하다가 512를 받은 뒤, 거부했던 5",
      store: (next: ParentValue, previous: ParentValue) => (next === 512 ? next : previous),
      keys: "512",
      outside: 5,
      typed: "512",
      want: "5",
    },
  ])(
    "값을 거부하거나 자르는 부모가 나중에 바꾼 값도 반영한다: $name",
    async ({ store, keys, outside, typed, want }) => {
      await render(<ResetParent store={store} outside={outside} />);
      await userEvent.click(textbox());
      await userEvent.keyboard(keys);
      await expect.element(textbox()).toHaveValue(typed);
      await changeOutside();
      await expectParent(outside);
      await expect.element(textbox()).toHaveValue(want);
    },
  );

  test("중간 값을 건너뛰고 마지막 값만 돌려준 뒤에도 앞서 보낸 값을 반영한다", async () => {
    const held: (() => void)[] = [];
    await render(<ResetParent held={held} outside={12} />);
    await userEvent.click(textbox());
    await userEvent.keyboard("123");
    for (const update of held.splice(0)) update();
    await expectParent(123);
    await changeOutside();
    await expectParent(12);
    await expect.element(textbox()).toHaveValue("12");
  });

  test.each([
    { name: "1 → 12", first: "12", returned: [1], more: "3", want: "123", parent: 123 },
    {
      name: "같은 값 두 번(1 → 12 → 1)",
      first: "12{Backspace}",
      returned: [1, 12],
      more: "3",
      want: "13",
      parent: 13,
    },
    {
      name: "지웠다가 같은 값(5 → null → 5)",
      first: "5{Backspace}5",
      returned: [5, null],
      more: "6",
      want: "56",
      parent: 56,
    },
    {
      name: "패턴 모드(0 → 01)",
      mask: "#### ####",
      first: "01",
      returned: ["0"],
      more: "2",
      want: "012",
      parent: "012",
    },
  ])(
    "늦게 돌려준 값 사이에 쳐도 친 글자를 지킨다: $name",
    async ({ mask, first, returned, more, want, parent }) => {
      const held: (() => void)[] = [];
      await render(<ResetParent mask={mask} held={held} outside={null} />);
      await userEvent.click(textbox());
      await userEvent.keyboard(first);
      for (const value of returned) {
        held.shift()?.();
        await expectParent(value);
      }
      await userEvent.keyboard(more);
      for (const update of held.splice(0)) {
        update();
        // 하나씩 따로 렌더해야 늦게 돌아온 값이 묶이지 않는다.
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      await expectParent(parent);
      await expect.element(textbox()).toHaveValue(want);
    },
  );

  test("비제어 패턴 모드도 앞자리 0을 지키고 틀을 넘는 숫자는 받지 않는다", async () => {
    await render(<NumberFormatInput aria-label="금액" mask="#### ####" defaultValue="0012" />);
    await typeAt(4, "3456789");
    await expect.element(textbox()).toHaveValue("0012 3456");
  });
});
