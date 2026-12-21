import { createRef, useState, type ReactElement, type ReactNode } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import { Field } from "../Field/Field";
import { NumberFormatInput } from "./NumberFormatInput";

const textbox = (name = "금액") => page.getByRole("textbox", { name });
const form = () => page.getByTestId("form").element() as HTMLFormElement;
const submitted = (name = "amount") => new FormData(form()).getAll(name);

function SubmitForm({
  onSubmit,
  children,
}: {
  onSubmit?: (data: Record<string, FormDataEntryValue>) => void;
  children: ReactNode;
}): ReactElement {
  return (
    <form
      data-testid="form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      {children}
      <button type="submit">보내기</button>
      <button type="reset">되돌리기</button>
    </form>
  );
}

describe("숫자 모드 제출 값", () => {
  test("구분자·prefix·suffix를 뺀 숫자를 이름 하나로 한 번만 보낸다", async () => {
    await render(
      <SubmitForm>
        <NumberFormatInput aria-label="금액" name="amount" groupStyle={3} prefix="₩" suffix="원" />
      </SubmitForm>,
    );
    await userEvent.click(textbox());
    await userEvent.keyboard("1234567");
    await expect.element(textbox()).toHaveValue("₩1,234,567원");
    expect(submitted()).toEqual(["1234567"]);
    expect(textbox().element()).not.toHaveAttribute("name");
  });

  test("치는 중인 `-`는 빈 글자, 끝의 소수점은 빼고 보낸다", async () => {
    await render(
      <SubmitForm>
        <NumberFormatInput aria-label="금액" name="amount" allowNegative />
      </SubmitForm>,
    );
    await userEvent.click(textbox());
    await userEvent.keyboard("-");
    await expect.element(textbox()).toHaveValue("-");
    expect(submitted()).toEqual([""]);
    await userEvent.keyboard("1.");
    await expect.element(textbox()).toHaveValue("-1.");
    expect(submitted()).toEqual(["-1"]);
    await userEvent.keyboard("5");
    expect(submitted()).toEqual(["-1.5"]);
  });

  test("다른 locale의 소수점은 `.`으로, fixedDecimalPlaces로 채운 자리는 그대로 보낸다", async () => {
    await render(
      <SubmitForm>
        <NumberFormatInput
          aria-label="금액"
          name="amount"
          locale="de-DE"
          groupStyle={3}
          decimalPlaces={2}
          fixedDecimalPlaces
          defaultValue={1234.5}
        />
      </SubmitForm>,
    );
    await expect.element(textbox()).toHaveValue("1.234,50");
    expect(submitted()).toEqual(["1234.50"]);
  });

  test("큰 자릿수도 지수 표기 없이 친 숫자 그대로 보낸다", async () => {
    await render(
      <SubmitForm>
        <NumberFormatInput aria-label="금액" name="amount" />
      </SubmitForm>,
    );
    await userEvent.click(textbox());
    await userEvent.keyboard("123456789012345678901234");
    expect(submitted()).toEqual(["123456789012345678901234"]);
  });

  test("제어 입력은 받은 value를 보낸다", async () => {
    function Controlled(): ReactElement {
      const [value, setValue] = useState<number | null>(1234.5);

      return (
        <SubmitForm>
          <NumberFormatInput
            aria-label="금액"
            name="amount"
            groupStyle={3}
            value={value}
            onValueChange={(change) => setValue(change.value)}
          />
          <button type="button" onClick={() => setValue(null)}>
            비우기
          </button>
        </SubmitForm>
      );
    }
    await render(<Controlled />);
    expect(submitted()).toEqual(["1234.5"]);
    await page.getByRole("button", { name: "비우기" }).click();
    await expect.element(textbox()).toHaveValue("");
    expect(submitted()).toEqual([""]);
  });
});

describe("패턴 모드 제출 값", () => {
  test("틀의 고정 글자를 뺀 숫자 문자열을 앞자리 0까지 보낸다", async () => {
    await render(
      <SubmitForm>
        <NumberFormatInput aria-label="전화" name="phone" mask="###-####-####" />
      </SubmitForm>,
    );
    await userEvent.click(textbox("전화"));
    await userEvent.keyboard("0101234");
    await expect.element(textbox("전화")).toHaveValue("010-1234");
    expect(submitted("phone")).toEqual(["0101234"]);
    await userEvent.keyboard("5678");
    await expect.element(textbox("전화")).toHaveValue("010-1234-5678");
    expect(submitted("phone")).toEqual(["01012345678"]);
  });
});

describe("폼 연결", () => {
  test("빈 칸은 빈 글자를 보내고 name이 없으면 아무것도 보내지 않는다", async () => {
    await render(
      <SubmitForm>
        <NumberFormatInput aria-label="금액" name="amount" />
        <NumberFormatInput aria-label="이름 없음" defaultValue={5} />
      </SubmitForm>,
    );
    expect(submitted()).toEqual([""]);
    expect([...new FormData(form()).keys()]).toEqual(["amount"]);
  });

  test("form 속성으로 폼 밖에 둔 입력도 그 폼으로 보낸다", async () => {
    await render(
      <div>
        <SubmitForm>{null}</SubmitForm>
        <NumberFormatInput aria-label="금액" name="amount" form="outside" defaultValue={42} />
        <form id="outside" data-testid="outside" />
      </div>,
    );
    const outside = page.getByTestId("outside").element() as HTMLFormElement;
    expect(new FormData(outside).getAll("amount")).toEqual(["42"]);
    expect(submitted()).toEqual([]);
  });

  test("disabled면 보내지 않는다. Field의 disabled도 같다", async () => {
    await render(
      <SubmitForm>
        <NumberFormatInput aria-label="금액" name="amount" defaultValue={1} disabled />
        <Field label="합계" disabled>
          <NumberFormatInput name="total" defaultValue={2} />
        </Field>
        <Field label="세금" disabled>
          <NumberFormatInput name="tax" defaultValue={3} disabled={false} />
        </Field>
      </SubmitForm>,
    );
    expect(Object.fromEntries(new FormData(form()))).toEqual({ tax: "3" });
  });

  test("비제어 입력은 친 값을 보내고, reset하면 defaultValue로 돌아간다", async () => {
    const onSubmit = vi.fn();
    const onValueChange = vi.fn();
    await render(
      <SubmitForm onSubmit={onSubmit}>
        <NumberFormatInput
          aria-label="금액"
          name="amount"
          groupStyle={3}
          defaultValue={5000}
          onValueChange={onValueChange}
        />
      </SubmitForm>,
    );
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).toHaveBeenLastCalledWith({ amount: "5000" });
    await userEvent.click(textbox());
    await userEvent.keyboard("{End}7");
    await expect.element(textbox()).toHaveValue("50,007");
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).toHaveBeenLastCalledWith({ amount: "50007" });
    await page.getByRole("button", { name: "되돌리기" }).click();
    await expect.element(textbox()).toHaveValue("5,000");
    expect(onValueChange).toHaveBeenLastCalledWith({
      value: 5000,
      formattedValue: "5,000",
      digits: "5000",
    });
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).toHaveBeenLastCalledWith({ amount: "5000" });
  });

  test("required면 빈 칸일 때 제출을 막고, 값이 있으면 보낸다", async () => {
    const onSubmit = vi.fn();
    await render(
      <SubmitForm onSubmit={onSubmit}>
        <Field label="금액" required>
          <NumberFormatInput name="amount" />
        </Field>
      </SubmitForm>,
    );
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).not.toHaveBeenCalled();
    expect((textbox().element() as HTMLInputElement).validity.valueMissing).toBe(true);
    await userEvent.click(textbox());
    await userEvent.keyboard("12");
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).toHaveBeenLastCalledWith({ amount: "12" });
  });
});

describe("제출 값이 빈 required 칸", () => {
  const input = () => textbox().element() as HTMLInputElement;
  const browserMessage = (): string => {
    const probe = document.createElement("input");
    probe.required = true;

    return probe.validationMessage;
  };

  test("`-`만 친 required 칸은 브라우저의 값 없음 문구로 막고, 숫자를 치면 풀린다", async () => {
    const onSubmit = vi.fn();
    await render(
      <SubmitForm onSubmit={onSubmit}>
        <Field label="금액" required>
          <NumberFormatInput name="amount" allowNegative />
        </Field>
      </SubmitForm>,
    );
    await userEvent.click(textbox());
    await userEvent.keyboard("-");
    await expect.element(textbox()).toHaveValue("-");
    expect(submitted()).toEqual([""]);
    expect(input().checkValidity()).toBe(false);
    expect(input().validationMessage).toBe(browserMessage());
    expect(input().validationMessage).not.toBe("");
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.click(textbox());
    await userEvent.keyboard("{End}1");
    await expect.element(textbox()).toHaveValue("-1");
    expect(input().checkValidity()).toBe(true);
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).toHaveBeenLastCalledWith({ amount: "-1" });

    await userEvent.click(textbox());
    await userEvent.keyboard("{End}{Backspace}");
    await expect.element(textbox()).toHaveValue("-");
    expect(input().checkValidity()).toBe(false);
  });

  test("required가 아니면 `-`만 친 칸도 막지 않고 빈 글자를 보낸다", async () => {
    const onSubmit = vi.fn();
    await render(
      <SubmitForm onSubmit={onSubmit}>
        <NumberFormatInput aria-label="금액" name="amount" allowNegative />
      </SubmitForm>,
    );
    await userEvent.click(textbox());
    await userEvent.keyboard("-");
    expect(input().checkValidity()).toBe(true);
    await page.getByRole("button", { name: "보내기" }).click();
    expect(onSubmit).toHaveBeenLastCalledWith({ amount: "" });
  });

  test("앱이 ref로 건 setCustomValidity는 입력해도 지우지 않는다", async () => {
    const ref = createRef<HTMLInputElement>();
    await render(
      <SubmitForm>
        <NumberFormatInput ref={ref} aria-label="금액" name="amount" required allowNegative />
      </SubmitForm>,
    );
    ref.current?.setCustomValidity("서버 오류");
    await userEvent.click(textbox());
    await userEvent.keyboard("12");
    await expect.element(textbox()).toHaveValue("12");
    expect(input().validationMessage).toBe("서버 오류");
  });
});
