import { useState, type ReactElement } from "react";
import { afterEach, describe, expect, test } from "vitest";
import { commands, page, server, userEvent } from "vitest/browser";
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

/**
 * 실제 클립보드로 `text`를 붙여넣는다. 「복사할 값」 칸이 함께 있어야 한다.
 * 함께 도는 browser instance가 클립보드를 바꿨으면 붙여넣기를 막고 다시 복사한다.
 */
async function pasteAt(position: number | readonly [number, number], text: string): Promise<void> {
  const source = page.getByRole("textbox", { name: "복사할 값" });
  await userEvent.fill(source, text);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await userEvent.click(source);
    (source.element() as HTMLInputElement).select();
    await userEvent.copy();
    await typeAt(position, "");
    const received = new Promise<string>((resolve) => {
      const listener = (event: ClipboardEvent): void => {
        const data = event.clipboardData?.getData("text") ?? "";
        if (data !== text) event.preventDefault();
        resolve(data);
      };
      window.addEventListener("paste", listener, { capture: true, once: true });
      cleanups.push(() => window.removeEventListener("paste", listener, true));
    });
    await userEvent.paste();
    if ((await received) === text) return;
  }
  throw new Error(`클립보드에서 ${JSON.stringify(text)}를 붙여넣지 못했다`);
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

describe("suffix와 겹치는 글자", () => {
  const nbsp = "\u00A0";
  const narrow = "\u202F";
  const usd = { groupStyle: 0, suffix: " USD" };
  const fixed = { suffix: " USD", decimalPlaces: 2, fixedDecimalPlaces: true };
  const fr = { locale: "fr-FR", suffix: " €" };

  interface PasteCase {
    name: string;
    props: NumberFormatInputProps;
    initial?: number;
    at?: number | [number, number];
    text: string;
    want: string;
    caret: number;
    digits: string;
  }

  const expectPaste = async ({
    props,
    initial = null,
    at = 0,
    text,
    want,
    caret,
    digits,
  }: Omit<PasteCase, "initial"> & { initial?: number | null }): Promise<void> => {
    const emits: Emit[] = [];
    await render(
      <div>
        <input aria-label="복사할 값" />
        <Echo emits={emits} initial={initial} {...props} />
      </div>,
    );
    await pasteAt(at, text);
    await expect.element(textbox()).toHaveValue(want);
    expect([input().selectionStart, input().selectionEnd]).toEqual([caret, caret]);
    const change = { value: Number(digits), formattedValue: want, digits, shown: want };
    expect(emits).toEqual([change]);

    input().blur();
    await expect.element(textbox()).toHaveValue(want);
    expect(emits).toEqual([change]);
  };

  test.each<PasteCase>([
    {
      name: "묶지 않는 USD",
      props: usd,
      text: "1 234 567",
      want: "1234567 USD",
      caret: 7,
      digits: "1234567",
    },
    {
      name: "묶는 USD",
      props: { suffix: " USD" },
      text: "1 234 567",
      want: "1,234,567 USD",
      caret: 9,
      digits: "1234567",
    },
    {
      name: "묶는 €와 prefix",
      props: { prefix: "$ ", suffix: " €" },
      text: "1 234 567",
      want: "$ 1,234,567 €",
      caret: 11,
      digits: "1234567",
    },
    { name: "앞뒤 공백", props: usd, text: " 1 234 ", want: "1234 USD", caret: 4, digits: "1234" },
    {
      name: "suffix까지",
      props: usd,
      text: "1 234 567 USD",
      want: "1234567 USD",
      caret: 7,
      digits: "1234567",
    },
    {
      name: "suffix의 일부",
      props: usd,
      text: "1 234 567 U",
      want: "1234567 USD",
      caret: 7,
      digits: "1234567",
    },
    {
      name: "숫자 앞의 통화 이름",
      props: usd,
      text: "USD 1 234",
      want: "1234 USD",
      caret: 4,
      digits: "1234",
    },
    {
      name: "값의 중간",
      props: usd,
      initial: 1234,
      at: 2,
      text: "5 6",
      want: "125634 USD",
      caret: 4,
      digits: "125634",
    },
    {
      name: "일부 선택",
      props: usd,
      initial: 1234,
      at: [1, 3],
      text: "5 6",
      want: "1564 USD",
      caret: 3,
      digits: "1564",
    },
    {
      name: "전체 선택",
      props: usd,
      initial: 1234,
      at: [0, 8],
      text: "5 678",
      want: "5678 USD",
      caret: 4,
      digits: "5678",
    },
    {
      name: "소수",
      props: usd,
      text: "1 234.56",
      want: "1234.56 USD",
      caret: 7,
      digits: "1234.56",
    },
    {
      name: "fixed",
      props: fixed,
      text: "1 234.5",
      want: "1,234.50 USD",
      caret: 7,
      digits: "1234.50",
    },
    {
      name: "음수",
      props: { ...usd, allowNegative: true },
      text: "-1 234",
      want: "-1234 USD",
      caret: 5,
      digits: "-1234",
    },
    {
      name: "NBSP suffix",
      props: { groupStyle: 0, suffix: `${nbsp}€` },
      text: `1${nbsp}234`,
      want: `1234${nbsp}€`,
      caret: 4,
      digits: "1234",
    },
    {
      name: "U+202F suffix",
      props: { groupStyle: 0, suffix: `${narrow}€` },
      text: `1${narrow}234`,
      want: `1234${narrow}€`,
      caret: 4,
      digits: "1234",
    },
    {
      name: "글자 suffix",
      props: { groupStyle: 0, suffix: "kg" },
      text: "12kg 34",
      want: "1234kg",
      caret: 4,
      digits: "1234",
    },
    {
      name: "값이 여러 개인 가격 범위",
      props: { groupStyle: 0, suffix: "원" },
      text: "1000원 ~ 2000원",
      want: "10002000원",
      caret: 8,
      digits: "10002000",
    },
    {
      name: "fr-FR 소수 뒤의 공백",
      props: fr,
      text: "1 234,5 6",
      want: `1${narrow}234,56 €`,
      caret: 8,
      digits: "1234.56",
    },
    {
      name: "숫자가 든 suffix의 일부",
      props: { suffix: " m2" },
      text: "1234m2",
      want: "1,234 m2",
      caret: 5,
      digits: "1234",
    },
    {
      name: "공백 없는 suffix",
      props: { suffix: "원" },
      text: "1 234 567",
      want: "1,234,567원",
      caret: 9,
      digits: "1234567",
    },
    {
      name: "쉼표와 suffix",
      props: usd,
      text: "1,234 USD",
      want: "1234 USD",
      caret: 4,
      digits: "1234",
    },
    {
      name: "fr-FR",
      props: fr,
      text: `1${narrow}234,5 €`,
      want: `1${narrow}234,5 €`,
      caret: 7,
      digits: "1234.5",
    },
    {
      name: "숫자가 든 suffix까지",
      props: { suffix: " m2" },
      text: "1234 m2",
      want: "1,234 m2",
      caret: 5,
      digits: "1234",
    },
    {
      name: "칸에 있는 점",
      props: usd,
      initial: 12.34,
      at: 1,
      text: "5.6",
      want: "1562.34 USD",
      caret: 3,
      digits: "1562.34",
    },
  ])("$name: 붙여넣은 숫자가 잘리지 않고 커서가 맞으며 한 번만 알린다", expectPaste);

  const area = { groupStyle: 0, suffix: " m2" };
  const per = { groupStyle: 0, suffix: "/100g" };
  const rate = { groupStyle: 0, suffix: " p.a." };

  test.each<PasteCase>([
    {
      name: "뒤에 글자",
      props: area,
      text: "1234 m2 abc",
      want: "1234 m2",
      caret: 4,
      digits: "1234",
    },
    {
      name: "뒤에 괄호",
      props: area,
      text: "1234 m2 (전용)",
      want: "1234 m2",
      caret: 4,
      digits: "1234",
    },
    {
      name: "뒤에 마침표",
      props: area,
      text: "1234 m2.",
      want: "1234 m2",
      caret: 4,
      digits: "1234",
    },
    {
      name: "공백 없는 단위 뒤에 글자",
      props: area,
      text: "1234m2 abc",
      want: "1234 m2",
      caret: 4,
      digits: "1234",
    },
    {
      name: "/100g 뒤에 글자",
      props: per,
      text: "12/100g 할인",
      want: "12/100g",
      caret: 2,
      digits: "12",
    },
    { name: "앞에 단위", props: area, text: "m2 1234", want: "1234 m2", caret: 4, digits: "1234" },
    {
      name: "중간에 단위",
      props: area,
      text: "12 m2 (전용) 34",
      want: "1234 m2",
      caret: 4,
      digits: "1234",
    },
    {
      name: "단위의 일부 뒤에 글자",
      props: per,
      text: "12/100 할인",
      want: "12/100g",
      caret: 2,
      digits: "12",
    },
    {
      name: "다른 표기의 단위",
      props: area,
      text: "1234㎡ 이상",
      want: "1234 m2",
      caret: 4,
      digits: "1234",
    },
    {
      name: "점이 든 단위가 앞에",
      props: rate,
      text: "p.a. 1234",
      want: "1234 p.a.",
      caret: 4,
      digits: "1234",
    },
    {
      name: "USD 뒤의 마침표",
      props: usd,
      text: "1234 USD.",
      want: "1234 USD",
      caret: 4,
      digits: "1234",
    },
    {
      name: "정수 칸의 점이 든 단위",
      props: { groupStyle: 0, decimalPlaces: 0, suffix: "/0.5L" },
      text: "1234/0.5L",
      want: "1234/0.5L",
      caret: 4,
      digits: "1234",
    },
    {
      name: "소수점이 쉼표인 칸의 점이 든 단위",
      props: { groupStyle: 0, locale: "fr-FR", suffix: "/0.5L" },
      text: "1234/0.5L",
      want: "1234/0.5L",
      caret: 4,
      digits: "1234",
    },
    {
      name: "값 중간",
      props: area,
      initial: 1234,
      at: 2,
      text: "56 m2 abc",
      want: "125634 m2",
      caret: 4,
      digits: "125634",
    },
  ])("$name: suffix에 든 숫자와 점은 값에 들어가지 않는다", expectPaste);

  test.each<PasteCase>([
    { name: "m2 칸의 12", props: area, text: "12", want: "12 m2", caret: 2, digits: "12" },
    { name: "m2 칸의 1 2", props: area, text: "1 2", want: "12 m2", caret: 2, digits: "12" },
    { name: "m2 칸의 1 m 2", props: area, text: "1 m 2", want: "12 m2", caret: 2, digits: "12" },
    { name: "m2 칸의 2", props: area, text: "2", want: "2 m2", caret: 1, digits: "2" },
    { name: "m2 칸의 22 m2", props: area, text: "22 m2", want: "22 m2", caret: 2, digits: "22" },
    {
      name: "m2 칸의 중간",
      props: area,
      initial: 1357,
      at: 2,
      text: "1 2",
      want: "131257 m2",
      caret: 4,
      digits: "131257",
    },
    {
      name: "m2 칸의 일부 선택",
      props: area,
      initial: 1357,
      at: [1, 2],
      text: "22 m2",
      want: "12257 m2",
      caret: 3,
      digits: "12257",
    },
    {
      name: "m2 칸의 전체 선택",
      props: area,
      initial: 1357,
      at: [0, 7],
      text: "2 3",
      want: "23 m2",
      caret: 2,
      digits: "23",
    },
    { name: "100g 칸의 100", props: per, text: "100", want: "100/100g", caret: 3, digits: "100" },
    {
      name: "100g 칸의 100 100",
      props: per,
      text: "100 100",
      want: "100100/100g",
      caret: 6,
      digits: "100100",
    },
    { name: "100g 칸의 1/12", props: per, text: "1/12", want: "112/100g", caret: 3, digits: "112" },
    {
      name: "100g 칸의 중간",
      props: per,
      initial: 1357,
      at: 2,
      text: "100 100",
      want: "1310010057/100g",
      caret: 8,
      digits: "1310010057",
    },
  ])("$name: 사용자가 넣은 숫자를 suffix의 숫자로 보지 않는다", expectPaste);

  test.each([
    { name: "중간", at: [2, 2] },
    { name: "일부 선택", at: [1, 3] },
    { name: "전체 선택", at: [0, 8] },
    { name: "숫자 끝", at: [4, 4] },
  ] as const)("$name: 공백이나 U를 쳐도 값과 선택이 그대로다", async ({ at }) => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={1234} {...usd} />);
    for (const key of ["[Space]", "U"]) {
      await typeAt(at, key);
      await expect.element(textbox()).toHaveValue("1234 USD");
      expect([input().selectionStart, input().selectionEnd]).toEqual(at);
    }
    expect(emits).toEqual([]);
  });

  test("구분자가 공백인 칸에서 전체를 선택하고 suffix만 붙여넣어도 값과 선택이 그대로다", async () => {
    const emits: Emit[] = [];
    await render(
      <div>
        <input aria-label="복사할 값" />
        <Echo emits={emits} initial={1234} groupSeparator=" " suffix=" USD" />
      </div>,
    );
    await pasteAt([0, 9], " USD");
    await expect.element(textbox()).toHaveValue("1 234 USD");
    expect([input().selectionStart, input().selectionEnd]).toEqual([0, 9]);
    expect(emits).toEqual([]);
  });

  test("숫자 사이에 공백을 쳐도 다음 숫자가 들어간다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} {...usd} />);
    await typeAt(0, "1[Space]234");
    await expect.element(textbox()).toHaveValue("1234 USD");
    expect(emits.map((change) => change.value)).toEqual([1, 12, 123, 1234]);
  });

  test("suffix에 점이 있어도 소수점을 칠 수 있다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} groupStyle={0} suffix=" p.a." />);
    await typeAt(0, "1.5");
    await expect.element(textbox()).toHaveValue("1.5 p.a.");
    expect(emits.map((change) => change.digits)).toEqual(["1", "1.", "1.5"]);
  });
});

describe("커서 범위", () => {
  // macOS의 Firefox·WebKit은 Home·End로 커서를 옮기지 않는다.
  const isChromium = server.browser === "chromium";
  const toEnd = isChromium ? "{End}" : "{Meta>}{ArrowRight}{/Meta}";
  const toStart = isChromium ? "{Home}" : "{Meta>}{ArrowLeft}{/Meta}";
  const both = { groupStyle: 0, prefix: "$ ", suffix: "kg" };
  const negative = { ...both, allowNegative: true };
  const caret = () => [input().selectionStart, input().selectionEnd];

  function Uncontrolled({
    emits,
    initial,
    ...props
  }: Omit<NumberFormatInputProps, "value" | "onValueChange"> & {
    emits: Emit[];
    initial: number | null;
  }): ReactElement {
    return (
      <NumberFormatInput
        {...({
          ...props,
          "aria-label": "금액",
          defaultValue: initial,
          onValueChange: (change: Change) => emits.push({ ...change, shown: input().value }),
        } as NumberFormatInputProps)}
      />
    );
  }

  describe.each([
    { mode: "제어", Field: Echo },
    { mode: "비제어", Field: Uncontrolled },
  ])("$mode 칸", ({ Field }) => {
    test.each<{
      name: string;
      props: NumberFormatInputProps;
      initial?: number;
      at: number | [number, number];
      move: string;
      want: string;
    }>([
      {
        name: "kg End",
        props: { groupStyle: 0, suffix: "kg" },
        at: 0,
        move: toEnd,
        want: "1234kg",
      },
      {
        name: "kg 오른쪽 화살표",
        props: { groupStyle: 0, suffix: "kg" },
        at: 0,
        move: "{ArrowRight}".repeat(4),
        want: "1234kg",
      },
      {
        name: "묶는 USD End",
        props: { groupStyle: 3, suffix: " USD" },
        at: 0,
        move: toEnd,
        want: "1,234 USD",
      },
      {
        name: "$ Home",
        props: { groupStyle: 0, prefix: "$" },
        at: 3,
        move: toStart,
        want: "$3412",
      },
      {
        name: "₩ Home",
        props: { groupStyle: 0, prefix: "₩" },
        at: 3,
        move: toStart,
        want: "₩3412",
      },
      {
        name: "숫자가 든 prefix 왼쪽 화살표",
        props: { groupStyle: 0, prefix: "N1 " },
        initial: 56,
        at: 5,
        move: "{ArrowLeft}".repeat(5),
        want: "N1 3456",
      },
      { name: "prefix와 suffix End", props: both, at: 2, move: toEnd, want: "$ 1234kg" },
      {
        name: "음수 Home",
        props: negative,
        initial: -12,
        at: 5,
        move: toStart,
        want: "-$ 3412kg",
      },
      {
        name: "음수 왼쪽 화살표",
        props: negative,
        initial: -12,
        at: 5,
        move: "{ArrowLeft}".repeat(6),
        want: "-$ 3412kg",
      },
      {
        name: "전체 선택 뒤 오른쪽 화살표",
        props: both,
        at: [0, 6],
        move: "{ArrowRight}",
        want: "$ 1234kg",
      },
      {
        name: "전체 선택 뒤 왼쪽 화살표",
        props: both,
        at: [0, 6],
        move: "{ArrowLeft}",
        want: "$ 3412kg",
      },
    ])(
      "$name: 커서를 옮기고 바로 친 34가 숫자에 들어간다",
      async ({ props, initial = 12, at, move, want }) => {
        const emits: Emit[] = [];
        await render(<Field emits={emits} initial={initial} {...props} />);
        // 한 번에 보내야 글자가 selectionchange보다 먼저 오는 경우를 검사할 수 있다.
        await typeAt(at, `${move}34`);
        await expect.element(textbox()).toHaveValue(want);
        expect(emits).toHaveLength(2);
        expect(emits.at(-1)).toMatchObject({ formattedValue: want, shown: want });
      },
    );

    test.each([
      { name: "묶음", props: { groupStyle: 3 }, initial: -1234567, want: "1,234,567" },
      { name: "소수", props: { groupStyle: 0 }, initial: -12.5, want: "12.5" },
      {
        name: "fixed",
        props: { groupStyle: 3, decimalPlaces: 2, fixedDecimalPlaces: true },
        initial: -1234.5,
        want: "1,234.50",
      },
      { name: "-0.5", props: { groupStyle: 0 }, initial: -0.5, want: "0.5" },
    ])(
      "$name: 숫자 맨 앞의 Backspace 한 번은 부호만 지우고, 이어서 친 -는 부호를 되살린다",
      async ({ props, initial, want }) => {
        for (const suffix of ["", "kg"]) {
          const emits: Emit[] = [];
          const affix = { prefix: "$ ", suffix, allowNegative: true };
          const screen = await render(
            <Field emits={emits} initial={initial} {...props} {...affix} />,
          );
          await typeAt(3, "{Backspace}");
          await expect.element(textbox()).toHaveValue(`$ ${want}${suffix}`);
          expect(caret()).toEqual([2, 2]);
          expect(emits.map((change) => change.formattedValue)).toEqual([`$ ${want}${suffix}`]);

          await userEvent.keyboard("-");
          await expect.element(textbox()).toHaveValue(`-$ ${want}${suffix}`);
          expect(caret()).toEqual([3, 3]);
          expect(emits).toHaveLength(2);
          await screen.unmount();
        }
      },
    );
  });

  test("부모가 값을 되돌려도 부호를 지울 때 한 번만 알리고 바로 친 숫자가 들어간다", async () => {
    const values: (number | null)[] = [];
    await render(
      <NumberFormatInput
        {...negative}
        aria-label="금액"
        value={-12}
        onValueChange={(change) => values.push(change.value)}
      />,
    );
    await typeAt(3, "{Backspace}3");
    await expect.element(textbox()).toHaveValue("$ 312kg");
    expect(values).toEqual([12, 312]);
  });

  test("-0과 부호만 남은 칸에서도 Backspace로 부호를 지운다", async () => {
    await render(<Echo emits={[]} {...negative} />);
    await typeAt(0, "-0");
    await expect.element(textbox()).toHaveValue("-$ 0kg");
    await userEvent.keyboard(`${toStart}{Backspace}`);
    await expect.element(textbox()).toHaveValue("$ 0kg");
    expect(caret()).toEqual([2, 2]);

    await userEvent.keyboard("{Delete}-");
    await expect.element(textbox()).toHaveValue("-$ kg");
    await userEvent.keyboard("{Backspace}");
    await expect.element(textbox()).toHaveValue("");
  });

  test("부호가 없으면 숫자 맨 앞의 Backspace와 맨 끝의 Delete는 값과 커서를 그대로 둔다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={12} {...both} />);
    await typeAt(2, "{Backspace}");
    expect(caret()).toEqual([2, 2]);
    await typeAt(4, "{Delete}");
    expect(caret()).toEqual([4, 4]);
    expect(input().value).toBe("$ 12kg");
    expect(emits).toEqual([]);
  });

  test("끝으로 간 뒤 바로 누른 Backspace는 마지막 숫자를 지운다", async () => {
    await render(<Echo emits={[]} initial={12} {...both} />);
    await typeAt(2, `${toEnd}{Backspace}`);
    await expect.element(textbox()).toHaveValue("$ 1kg");
  });

  test("칸의 양 끝을 클릭하거나 코드로 옮긴 커서는 숫자 범위로 돌아온다", async () => {
    await render(<Echo emits={[]} initial={12} {...both} />);
    // macOS의 Chromium은 글자 줄보다 위를 클릭하면 커서를 맨 앞에 두므로 세로 가운데를 클릭한다.
    const y = input().clientHeight / 2;
    await userEvent.click(textbox(), { position: { x: input().clientWidth - 3, y } });
    await expect.poll(caret).toEqual([4, 4]);
    await userEvent.click(textbox(), { position: { x: 2, y } });
    await expect.poll(caret).toEqual([2, 2]);
    input().setSelectionRange(6, 6);
    await expect.poll(caret).toEqual([4, 4]);
    input().setSelectionRange(0, 0);
    await expect.poll(caret).toEqual([2, 2]);
  });

  test("mouseup이 오지 않아도 다음에 친 숫자는 들어간다", async () => {
    await render(<Echo emits={[]} initial={12} {...both} />);
    await typeAt(2, "");
    input().dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    await userEvent.keyboard(`${toEnd}34`);
    await expect.element(textbox()).toHaveValue("$ 1234kg");
  });

  test.each([
    { name: "빈 칸", props: { groupStyle: 0 }, want: "1234kg", values: [12, 123, 1234] },
    {
      name: "fixed 칸",
      props: { groupStyle: 3, decimalPlaces: 2, fixedDecimalPlaces: true },
      want: "1,234.00kg",
      values: [12, 123, 1234],
    },
  ])("$name: suffix까지 붙여넣은 뒤 바로 친 숫자가 이어진다", async ({ props, want, values }) => {
    const emits: Emit[] = [];
    await render(
      <div>
        <input aria-label="복사할 값" />
        <Echo emits={emits} {...props} suffix="kg" />
      </div>,
    );
    await pasteAt(0, "12kg");
    await userEvent.keyboard("34");
    await expect.element(textbox()).toHaveValue(want);
    expect(emits.map((change) => change.value)).toEqual(values);
  });

  test("첫 숫자를 치거나 바깥에서 값을 바꿔도 커서는 숫자 끝에 있다", async () => {
    let setOutside: (value: number | null) => void = () => {};
    function Parent(): ReactElement {
      const [value, setValue] = useState<number | null>(null);
      setOutside = setValue;

      return (
        <NumberFormatInput
          {...both}
          aria-label="금액"
          value={value}
          onValueChange={(change) => setValue(change.value)}
        />
      );
    }
    await render(<Parent />);
    await typeAt(0, "7");
    await expect.element(textbox()).toHaveValue("$ 7kg");
    expect(caret()).toEqual([3, 3]);
    await userEvent.keyboard("{Backspace}");
    await expect.element(textbox()).toHaveValue("");
    setOutside(12);
    await expect.element(textbox()).toHaveValue("$ 12kg");
    await expect.poll(caret).toEqual([4, 4]);
  });

  test("전체를 선택해 복사하면 prefix와 suffix도 복사된다", async () => {
    await render(
      <div>
        <Echo emits={[]} initial={12} {...both} />
        <input aria-label="붙여넣을 칸" />
      </div>,
    );
    const target = page.getByRole("textbox", { name: "붙여넣을 칸" });
    // 함께 도는 browser instance가 클립보드를 바꿀 수 있어 다시 복사한다.
    await expect
      .poll(async () => {
        await userEvent.clear(target);
        await typeAt(2, "{ControlOrMeta>}a{/ControlOrMeta}");
        const selected = caret();
        await userEvent.copy();
        await userEvent.click(target);
        await userEvent.paste();

        return [selected, (target.element() as HTMLInputElement).value];
      })
      .toEqual([[0, 6], "$ 12kg"]);
  });

  test("Shift로 넓힌 선택은 prefix와 suffix까지 이어진다", async () => {
    await render(<Echo emits={[]} initial={12} {...both} />);
    await typeAt(3, "{Shift>}{ArrowRight}{ArrowRight}{ArrowRight}{/Shift}");
    await expect.poll(caret).toEqual([3, 6]);
    await typeAt(3, "{Shift>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Shift}");
    await expect.poll(caret).toEqual([0, 3]);
  });

  test("읽기 전용 칸은 커서를 숫자 범위에 두고 전체를 선택할 수 있다", async () => {
    await render(<Echo emits={[]} initial={12} {...both} readOnly />);
    await typeAt(3, "");
    input().setSelectionRange(6, 6);
    await expect.poll(caret).toEqual([4, 4]);
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
    await expect.poll(caret).toEqual([0, 6]);
  });

  test("선택이 suffix 안에만 있으면 친 글자를 무시하고 선택을 그대로 둔다", async () => {
    const emits: Emit[] = [];
    await render(<Echo emits={emits} initial={12} groupStyle={0} suffix=" m2" />);
    for (const key of ["3", "2", "[Space]"]) {
      await typeAt([3, 5], key);
      expect(caret()).toEqual([3, 5]);
    }
    expect(input().value).toBe("12 m2");
    expect(emits).toEqual([]);
  });

  test("포커스가 없는 칸은 커서를 옮기지도, 포커스를 가져오지도 않는다", async () => {
    await render(
      <div>
        <input aria-label="다른 칸" />
        <Echo emits={[]} initial={12} {...both} />
      </div>,
    );
    const other = page.getByRole("textbox", { name: "다른 칸" });
    await userEvent.click(other);
    input().setSelectionRange(6, 6);
    await userEvent.keyboard("1");
    await expect.element(other).toHaveValue("1");
    expect(document.activeElement).toBe(other.element());
    expect(caret()).toEqual([6, 6]);
  });

  test.each<{ name: string; props: object; at: number }>([
    {
      name: "prefix가 없는 음수의 부호 앞",
      props: { initial: -12, groupStyle: 0, suffix: "kg", allowNegative: true },
      at: 0,
    },
    { name: "prefix와 suffix가 없는 칸의 끝", props: { initial: 12, groupStyle: 0 }, at: 2 },
    { name: "패턴 모드의 끝", props: { initial: "010", mask: "(###)" }, at: 5 },
  ])("$name: 커서를 둘 수 있다", async ({ props, at }) => {
    await render(<Echo emits={[]} {...props} />);
    await typeAt(at, "{Shift}");
    expect(caret()).toEqual([at, at]);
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
