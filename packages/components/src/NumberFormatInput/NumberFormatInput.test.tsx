import {
  createRef,
  useState,
  type ComponentProps,
  type Dispatch,
  type ReactElement,
  type SetStateAction,
} from "react";
import { describe, expect, test, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import { Field } from "../Field/Field";
import { Input } from "../Input/Input";
import { formatNumber } from "./libs/formatNumber";
import { NumberFormatInput, type NumberFormatInputProps } from "./NumberFormatInput";
import type { NumberFormatOptions, NumericFormatOptions } from "./types";

type ValueChangeHandler = NonNullable<NumberFormatInputProps["onValueChange"]>;
type Change = Parameters<ValueChangeHandler>[0];

function Controlled({
  initial = null,
  changes,
  ...props
}: NumericFormatOptions &
  Pick<ComponentProps<"input">, "onCompositionStart" | "onInput"> & {
    initial?: number | null;
    changes?: Change[];
  }): ReactElement {
  const [value, setValue] = useState<number | null>(initial);

  return (
    <>
      <NumberFormatInput
        {...props}
        aria-label="금액"
        value={value}
        onValueChange={(change) => {
          changes?.push(change);
          setValue(change.value);
        }}
      />
      <output data-testid="value">{String(value)}</output>
      <button type="button" onClick={() => setValue(null)}>
        비우기
      </button>
      <button type="button" onClick={() => setValue(5000)}>
        5000
      </button>
    </>
  );
}

const textbox = () => page.getByRole("textbox", { name: "금액" });

describe("Input 연결", () => {
  test("Field의 label·설명·오류가 연결되고 ref·size·invalid가 Input과 같다", async () => {
    const ref = createRef<HTMLInputElement>();
    await render(
      <div>
        <Field label="금액" description="원 단위" error="금액을 확인하세요" invalid>
          <NumberFormatInput ref={ref} size="lg" />
        </Field>
        <Input size="lg" aria-label="비교" />
      </div>,
    );
    const input = textbox().element() as HTMLInputElement;
    const plain = page.getByRole("textbox", { name: "비교" }).element() as HTMLInputElement;
    expect(ref.current).toBe(input);
    expect(input.type).toBe("text");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("data-invalid")).toBe(true);
    expect(input.getAttribute("aria-describedby")?.split(" ")).toHaveLength(2);
    expect(input.getBoundingClientRect().height).toBe(plain.getBoundingClientRect().height);
    await expect.element(page.getByText("금액을 확인하세요")).toBeVisible();
  });

  test("Field의 disabled·required를 따른다", async () => {
    await render(
      <Field label="금액" disabled required>
        <NumberFormatInput />
      </Field>,
    );
    const input = textbox().element() as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
  });

  test("inputMode는 소수를 받으면 decimal, 정수·패턴이면 numeric이고, 직접 준 값이 이긴다", async () => {
    await render(
      <div>
        <NumberFormatInput aria-label="소수" />
        <NumberFormatInput aria-label="정수" decimalPlaces={0} />
        <NumberFormatInput aria-label="전화" mask="###-####-####" />
        <NumberFormatInput aria-label="직접" inputMode="text" />
      </div>,
    );
    const mode = (name: string) =>
      (page.getByRole("textbox", { name }).element() as HTMLInputElement).inputMode;
    expect(mode("소수")).toBe("decimal");
    expect(mode("정수")).toBe("numeric");
    expect(mode("전화")).toBe("numeric");
    expect(mode("직접")).toBe("text");
  });
});

describe("숫자 모드", () => {
  test("칠 때 바로 천 단위 구분자를 넣고 숫자·화면 글자·digits로 알린다", async () => {
    const changes: Change[] = [];
    await render(<Controlled changes={changes} />);
    await userEvent.click(textbox());
    await userEvent.keyboard("1234567");
    await expect.element(textbox()).toHaveValue("1,234,567");
    expect(changes.at(-1)).toEqual({
      value: 1234567,
      formattedValue: "1,234,567",
      digits: "1234567",
    });
  });

  // Maskito 동작을 따른다(ADR 0043). 이전에는 쉼표 앞의 숫자를 바로 지웠다.
  test("구분자 바로 뒤에서 Backspace를 누르면 값은 그대로 두고 커서만 구분자 앞으로 옮긴다", async () => {
    await render(<NumberFormatInput aria-label="금액" defaultValue={12345} />);
    const element = textbox().element() as HTMLInputElement;
    await userEvent.click(textbox());
    element.setSelectionRange(3, 3);
    await userEvent.keyboard("{Backspace}");
    await expect.element(textbox()).toHaveValue("12,345");
    expect(element.selectionStart).toBe(2);
    await userEvent.keyboard("{Backspace}");
    await expect.element(textbox()).toHaveValue("1,345");
  });

  test("prefix·suffix는 값이 있을 때만 붙고 digits에는 들어가지 않는다", async () => {
    const changes: Change[] = [];
    await render(<Controlled changes={changes} prefix="₩" suffix=" 원" />);
    await expect.element(textbox()).toHaveValue("");
    await userEvent.click(textbox());
    await userEvent.keyboard("12000");
    await expect.element(textbox()).toHaveValue("₩12,000 원");
    expect(changes.at(-1)).toEqual({ value: 12000, formattedValue: "₩12,000 원", digits: "12000" });
  });

  // fixedDecimalPlaces는 이전 문서와 달리 blur가 아니라 치는 중에 채운다(ADR 0043).
  test("decimalPlaces보다 긴 소수는 받지 않고, fixedDecimalPlaces는 치는 중에 자리를 채우고 그 자리를 덮어쓴다", async () => {
    const changes: Change[] = [];
    await render(<Controlled changes={changes} decimalPlaces={2} fixedDecimalPlaces />);
    await userEvent.click(textbox());
    await userEvent.keyboard("3.14159");
    await expect.element(textbox()).toHaveValue("3.14");
    await userEvent.clear(textbox());
    await userEvent.keyboard("7");
    await expect.element(textbox()).toHaveValue("7.00");
    expect(changes.at(-1)).toEqual({ value: 7, formattedValue: "7.00", digits: "7.00" });
    await userEvent.keyboard(".5");
    await expect.element(textbox()).toHaveValue("7.50");
  });

  test("decimalPlaces 0이면 소수점을 받지 않는다", async () => {
    await render(<Controlled decimalPlaces={0} />);
    await userEvent.click(textbox());
    await userEvent.keyboard("12.5");
    await expect.element(textbox()).toHaveValue("125");
  });

  test("음수는 allowNegative일 때만 받고, `-`만 친 중간 상태는 제어 입력에서도 남는다", async () => {
    const changes: Change[] = [];
    await render(
      <div>
        <NumberFormatInput aria-label="기본" />
        <Controlled changes={changes} allowNegative initial={5} />
      </div>,
    );
    await userEvent.click(page.getByRole("textbox", { name: "기본" }));
    await userEvent.keyboard("-3");
    await expect.element(page.getByRole("textbox", { name: "기본" })).toHaveValue("3");

    await userEvent.tripleClick(textbox());
    await userEvent.keyboard("-");
    await expect.element(textbox()).toHaveValue("-");
    expect(changes.at(-1)).toEqual({ value: null, formattedValue: "-", digits: "-" });
    await userEvent.keyboard("1200");
    await expect.element(textbox()).toHaveValue("-1,200");
    await expect.element(page.getByTestId("value")).toHaveTextContent("-1200");
  });

  test("소수점으로 끝나는 중간 상태가 제어 입력에서 지워지지 않는다", async () => {
    await render(<Controlled />);
    await userEvent.click(textbox());
    await userEvent.keyboard("1.");
    await expect.element(textbox()).toHaveValue("1.");
    await userEvent.keyboard("5");
    await expect.element(page.getByTestId("value")).toHaveTextContent("1.5");
  });

  test("바깥에서 value를 바꾸면 다시 포맷하고, 이때는 onValueChange를 부르지 않는다", async () => {
    const changes: Change[] = [];
    await render(<Controlled changes={changes} initial={1234} />);
    await expect.element(textbox()).toHaveValue("1,234");
    await page.getByRole("button", { name: "5000" }).click();
    await expect.element(textbox()).toHaveValue("5,000");
    await page.getByRole("button", { name: "비우기" }).click();
    await expect.element(textbox()).toHaveValue("");
    expect(changes).toEqual([]);
  });

  test("defaultValue는 포맷해 보여 주고 처음 렌더에서 onValueChange를 부르지 않는다", async () => {
    const onValueChange = vi.fn();
    await render(
      <NumberFormatInput aria-label="금액" defaultValue={1234.5} onValueChange={onValueChange} />,
    );
    await expect.element(textbox()).toHaveValue("1,234.5");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test("만 단위로 묶는다", async () => {
    await render(<Controlled groupStyle="wan" />);
    await userEvent.click(textbox());
    await userEvent.keyboard("123456789");
    await expect.element(textbox()).toHaveValue("1,2345,6789");
  });

  test("locale의 구분자를 쓰고, 직접 준 구분자가 이긴다", async () => {
    const changes: Change[] = [];
    await render(
      <div>
        <Controlled changes={changes} locale="de-DE" />
        <NumberFormatInput aria-label="공백" groupSeparator=" " defaultValue={1234567} />
      </div>,
    );
    await userEvent.click(textbox());
    await userEvent.keyboard("1234567,5");
    await expect.element(textbox()).toHaveValue("1.234.567,5");
    expect(changes.at(-1)).toEqual({
      value: 1234567.5,
      formattedValue: "1.234.567,5",
      digits: "1234567.5",
    });
    await expect.element(page.getByRole("textbox", { name: "공백" })).toHaveValue("1 234 567");
  });

  test("groupStyle none이면 묶지 않는다", async () => {
    await render(<NumberFormatInput aria-label="금액" groupStyle="none" defaultValue={1234567} />);
    await expect.element(textbox()).toHaveValue("1234567");
  });
});

describe("패턴 모드", () => {
  function Phone({ changes }: { changes: Change[] }): ReactElement {
    const [digits, setDigits] = useState("01012345678");

    return (
      <>
        <NumberFormatInput
          aria-label="휴대폰"
          mask={["###-###-####", "###-####-####"]}
          value={digits}
          onValueChange={(change) => {
            changes.push(change);
            setDigits(change.digits);
          }}
        />
        <output data-testid="digits">{digits}</output>
      </>
    );
  }

  test("문자열 value로 앞자리 0을 지키고, 자릿수에 맞는 틀로 바꾼다", async () => {
    const changes: Change[] = [];
    await render(<Phone changes={changes} />);
    const phone = page.getByRole("textbox", { name: "휴대폰" });
    await expect.element(phone).toHaveValue("010-1234-5678");

    await userEvent.click(phone);
    await userEvent.keyboard("{End}{Backspace}");
    await expect.element(phone).toHaveValue("010-123-4567");
    expect(changes.at(-1)).toEqual({
      value: 101234567,
      formattedValue: "010-123-4567",
      digits: "0101234567",
    });
    await expect.element(page.getByTestId("digits")).toHaveTextContent("0101234567");

    await userEvent.keyboard("9");
    await expect.element(phone).toHaveValue("010-1234-5679");
  });

  test("비제어: 렌더마다 새 mask 배열이어도 가운데를 고칠 때 값과 caret이 그대로다", async () => {
    function Rerendered(): ReactElement {
      const [count, setCount] = useState(0);

      return (
        <>
          <NumberFormatInput
            aria-label="전화"
            mask={["###-###-####", "###-####-####"]}
            defaultValue="0311234567"
          />
          <button type="button" onClick={() => setCount(count + 1)}>
            렌더 {count}
          </button>
        </>
      );
    }
    await render(<Rerendered />);
    const phone = page.getByRole("textbox", { name: "전화" });
    const element = phone.element() as HTMLInputElement;
    const rerender = page.getByRole("button").element() as HTMLButtonElement;
    await userEvent.click(phone);
    element.setSelectionRange(5, 5);
    await userEvent.keyboard("9");
    await expect.element(phone).toHaveValue("031-1923-4567");

    // element.click()은 포커스를 옮기지 않아 편집 중 다시 렌더하는 상황이 된다.
    rerender.click();
    await expect.element(page.getByRole("button", { name: "렌더 1" })).toBeVisible();
    await expect.element(phone).toHaveValue("031-1923-4567");
    expect(document.activeElement).toBe(element);
    expect(element.selectionStart).toBe(6);

    await userEvent.keyboard("{Backspace}");
    await expect.element(phone).toHaveValue("031-123-4567");
    expect(element.selectionStart).toBe(5);
  });

  test("제어: 렌더마다 새 mask 배열이어도 가운데를 고칠 때 값과 caret이 그대로다", async () => {
    const changes: Change[] = [];
    await render(<Phone changes={changes} />);
    const phone = page.getByRole("textbox", { name: "휴대폰" });
    const element = phone.element() as HTMLInputElement;
    await userEvent.click(phone);
    element.setSelectionRange(5, 5);
    await userEvent.keyboard("{Backspace}");
    await expect.element(phone).toHaveValue("010-234-5678");
    expect(element.selectionStart).toBe(4);

    await userEvent.keyboard("9");
    await expect.element(phone).toHaveValue("010-9234-5678");
    expect(element.selectionStart).toBe(5);
    expect(changes).toHaveLength(2);
  });

  test("틀보다 많은 숫자와 숫자가 아닌 글자는 받지 않는다", async () => {
    await render(<NumberFormatInput aria-label="전화" mask="###-####-####" />);
    const phone = page.getByRole("textbox", { name: "전화" });
    await userEvent.click(phone);
    await userEvent.keyboard("010a1234-56789999");
    await expect.element(phone).toHaveValue("010-1234-5678");
  });

  test("비어 있는 자리 앞의 고정 글자는 쓰지 않아 Backspace가 숫자를 지운다", async () => {
    await render(<NumberFormatInput aria-label="전화" mask="###-####-####" />);
    const phone = page.getByRole("textbox", { name: "전화" });
    await userEvent.click(phone);
    await userEvent.keyboard("0101");
    await expect.element(phone).toHaveValue("010-1");
    await userEvent.keyboard("{Backspace}");
    await expect.element(phone).toHaveValue("010");
    await userEvent.keyboard("{Backspace}");
    await expect.element(phone).toHaveValue("01");
  });

  test("카드번호처럼 큰 자릿수는 digits가 정확하다", async () => {
    const changes: Change[] = [];
    await render(
      <NumberFormatInput
        aria-label="카드"
        mask="#### #### #### ####"
        onValueChange={(change) => changes.push(change)}
      />,
    );
    const card = page.getByRole("textbox", { name: "카드" });
    await userEvent.click(card);
    await userEvent.keyboard("9999888877776666");
    await expect.element(card).toHaveValue("9999 8888 7777 6666");
    const change = changes.at(-1);
    expect(change?.formattedValue).toBe("9999 8888 7777 6666");
    expect(change?.digits).toBe("9999888877776666");
    expect(Number.isSafeInteger(change?.value)).toBe(false);
  });

  test("숫자 모드 옵션은 타입으로 막는다", () => {
    // @ts-expect-error -- 패턴 모드는 숫자 모드 옵션(prefix 등)을 받지 않는다.
    void (<NumberFormatInput mask="###" prefix="₩" />);
    // @ts-expect-error -- 숫자 모드 value는 숫자다. 문자열은 패턴 모드에서만 받는다.
    void (<NumberFormatInput value="1234" />);
    // @ts-expect-error -- type은 text로 고정이다.
    void (<NumberFormatInput type="number" />);
    void (<NumberFormatInput mask="###" value="012" />);
  });
});

describe("onValueChange", () => {
  test.each([
    {
      mode: "숫자 모드",
      props: { suffix: "원" },
      typed: "1234",
      values: { value: 1234, formattedValue: "1,234원", digits: "1234" },
    },
    {
      mode: "패턴 모드",
      props: { mask: "###-####" },
      typed: "0101234",
      values: { value: 101234, formattedValue: "010-1234", digits: "0101234" },
    },
  ])("$mode: 객체 하나만 받고, 빈 칸이면 value가 null이다", async ({ props, typed, values }) => {
    const onValueChange = vi.fn<ValueChangeHandler>();
    await render(<NumberFormatInput {...props} aria-label="금액" onValueChange={onValueChange} />);
    await userEvent.click(textbox());
    await userEvent.keyboard(typed);
    await expect.element(textbox()).toHaveValue(values.formattedValue);
    expect(onValueChange.mock.calls.at(-1)).toEqual([values]);

    await userEvent.clear(textbox());
    await expect.element(textbox()).toHaveValue("");
    expect(onValueChange.mock.calls.at(-1)).toEqual([
      { value: null, formattedValue: "", digits: "" },
    ]);
  });

  test("인자를 나눠 받는 처리기는 타입으로 막는다", () => {
    const handler: NumberFormatInputProps["onValueChange"] = ({ digits }) => void digits;
    void (<NumberFormatInput onValueChange={handler} />);
    const setAmount: Dispatch<SetStateAction<number | null>> = () => {};
    // @ts-expect-error -- 값은 객체 하나로 온다. 숫자 상태 setter를 바로 넘길 수 없다.
    void (<NumberFormatInput onValueChange={setAmount} />);
    // @ts-expect-error -- 두 번째 인자는 없다.
    void (<NumberFormatInput onValueChange={(_: unknown, text: string) => void text} />);
    // @ts-expect-error -- 세 번째 인자는 없다.
    void (<NumberFormatInput onValueChange={(_: unknown, __: string, d: string) => void d} />);
  });
});

describe("readOnly", () => {
  test.each([
    {
      mode: "숫자 모드",
      props: { suffix: "원", decimalPlaces: 0, defaultValue: 1234 },
      initial: "1,234원",
      caret: 5,
      edited: { typed: "12,345원", pasted: "123,467원" },
    },
    {
      mode: "패턴 모드",
      props: { mask: "###-####-####", defaultValue: "0101234" },
      initial: "010-1234",
      caret: 8,
      edited: { typed: "010-1234-5", pasted: "010-1234-67" },
    },
  ])(
    "$mode: 편집 칸을 바꾸는 키 입력·붙여넣기를 해도 포커스만 되고 값은 그대로다",
    async ({ props, initial, caret, edited }) => {
      const onValueChange = { editable: vi.fn(), readOnly: vi.fn() };
      const received: string[] = [];
      const record = {
        onKeyDown: (event: { key: string }) => received.push(event.key),
        onPaste: (event: { clipboardData: DataTransfer }) =>
          received.push(`paste:${event.clipboardData.getData("text")}`),
      };
      await render(
        <div>
          {/* 함께 도는 browser instance와 클립보드가 겹쳐도 되게 모든 경우에 같은 글자를 복사한다. */}
          <Input aria-label="복사할 값" defaultValue="67" />
          <NumberFormatInput
            {...(props as NumberFormatInputProps)}
            {...record}
            aria-label="편집"
            onValueChange={onValueChange.editable}
          />
          <NumberFormatInput
            {...(props as NumberFormatInputProps)}
            {...record}
            aria-label="읽기 전용"
            readOnly
            onValueChange={onValueChange.readOnly}
          />
        </div>,
      );
      await userEvent.tripleClick(page.getByRole("textbox", { name: "복사할 값" }));
      await userEvent.copy();

      const attempt = async (name: string, expected: { typed: string; pasted: string }) => {
        const field = page.getByRole("textbox", { name, exact: true });
        const element = field.element() as HTMLInputElement;
        received.length = 0;
        await userEvent.click(field);
        await expect.element(field).toHaveFocus();
        element.setSelectionRange(caret, caret);

        await userEvent.keyboard("5");
        await expect.poll(() => received.at(-1)).toBe("5");
        await expect.element(field).toHaveValue(expected.typed);

        await userEvent.keyboard("{Backspace}");
        await expect.poll(() => received.at(-1)).toBe("Backspace");
        await expect.element(field).toHaveValue(initial);
        expect(element.selectionStart).toBe(caret);

        await userEvent.paste();
        await expect.poll(() => received.at(-1)).toBe("paste:67");
        await expect.element(field).toHaveValue(expected.pasted);
      };

      await attempt("편집", edited);
      expect(onValueChange.editable).toHaveBeenCalledTimes(3);

      await attempt("읽기 전용", { typed: initial, pasted: initial });
      expect(onValueChange.readOnly).not.toHaveBeenCalled();
    },
  );
});

describe("IME 조합", () => {
  test("한글 조합 글자는 칸에 남지 않고, 앞서 친 숫자와 넘긴 처리기는 그대로다", async () => {
    const changes: Change[] = [];
    const onCompositionStart = vi.fn();
    const onInput = vi.fn();
    await render(
      <Controlled changes={changes} onCompositionStart={onCompositionStart} onInput={onInput} />,
    );
    const element = textbox().element() as HTMLInputElement;
    await userEvent.click(textbox());
    await userEvent.keyboard("1234");
    const before = changes.length;

    await commands.imeCompose(["ㄹ", "라"]);
    expect(element.value).toBe("1,234");
    await commands.imeCompose([], "라");
    expect(element.value).toBe("1,234");
    expect(changes).toHaveLength(before);

    await userEvent.keyboard("5");
    await expect.element(textbox()).toHaveValue("12,345");
    expect(onCompositionStart).toHaveBeenCalled();
    expect(onInput).toHaveBeenCalled();
  });

  test("패턴 모드에서도 조합 글자가 남지 않는다", async () => {
    await render(<NumberFormatInput aria-label="전화" mask="###-####-####" />);
    const phone = page.getByRole("textbox", { name: "전화" });
    await userEvent.click(phone);
    await userEvent.keyboard("0101");
    await commands.imeCompose(["ㄱ", "가"], "가");
    await expect.element(phone).toHaveValue("010-1");
  });
});

describe("formatNumber와 같은 글자", () => {
  const cases: [number | string, NumberFormatOptions][] = [
    [1234567.891, { decimalPlaces: 2 }],
    [7, { decimalPlaces: 2, fixedDecimalPlaces: true, suffix: "%" }],
    [-1200, { allowNegative: true, prefix: "₩" }],
    [123456789, { groupStyle: "wan", suffix: "원" }],
    [1234567.5, { locale: "de-DE" }],
    ["01012345678", { mask: ["###-###-####", "###-####-####"] }],
    ["1234567812345678", { mask: "#### #### #### ####" }],
  ];

  test.each(cases)("%s, %j", async (value, options) => {
    // 숫자 모드는 문자열 value를 받지 않아 타입을 넓혀 넘긴다.
    const props = { ...options, defaultValue: value } as NumberFormatInputProps;
    await render(<NumberFormatInput aria-label="금액" {...props} />);
    await expect.element(textbox()).toHaveValue(formatNumber(value, options));
  });
});
