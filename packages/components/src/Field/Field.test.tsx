// 이름·설명은 브라우저가 계산한 접근 가능한 이름·설명으로 단언한다.
import { act, useState, type ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import { Field } from "./Field";
import { Checkbox } from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup/CheckboxGroup";
import { Combobox, ComboboxItem } from "../Combobox/index";
import { DatePicker } from "../DatePicker/DatePicker";
import { Input } from "../Input/Input";
import { NumberFormatInput } from "../NumberFormatInput/NumberFormatInput";
import { Radio } from "../Radio/Radio";
import { RadioGroup } from "../RadioGroup/RadioGroup";
import { Select, SelectItem } from "../Select/index";
import { Textarea } from "../Textarea/Textarea";
import {
  useFieldGroupControl,
  type FieldGroupControlInput,
} from "../_internal/hooks/useFieldGroupControl";

/** DatePicker처럼 세그먼트를 담은 group 입력. Field에 group 입력임을 알린다. */
function SegmentInput(props: FieldGroupControlInput): ReactElement {
  const { invalid, disabled, required, ...group } = useFieldGroupControl(props);

  return (
    <div
      role="group"
      {...group}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
    >
      <input
        aria-label="연"
        aria-invalid={invalid || undefined}
        disabled={disabled}
        required={required}
      />
    </div>
  );
}

describe("label 연결", () => {
  test("label이 입력창의 이름이 되고, label을 누르면 입력창에 포커스가 간다", async () => {
    await render(
      <Field label="이메일">
        <Input type="email" />
      </Field>,
    );
    const input = page.getByRole("textbox", { name: "이메일" });
    await expect.element(input).toHaveAccessibleName("이메일");

    await userEvent.click(page.getByText("이메일"));
    await expect.element(input).toHaveFocus();
  });

  test("Textarea도 같은 방식으로 이름이 붙는다", async () => {
    await render(
      <Field label="메모" description="200자까지 씁니다.">
        <Textarea />
      </Field>,
    );
    const textarea = page.getByRole("textbox", { name: "메모" });
    await expect.element(textarea).toHaveAccessibleDescription("200자까지 씁니다.");
    expect(textarea.element().tagName).toBe("TEXTAREA");
  });

  test("htmlFor로 입력창 id를 정한다", async () => {
    await render(
      <Field label="이름" htmlFor="name">
        <Input />
      </Field>,
    );
    expect(page.getByRole("textbox", { name: "이름" }).element()).toHaveAttribute("id", "name");
  });

  test("Field가 여러 개여도 id가 겹치지 않는다", async () => {
    await render(
      <div>
        <Field label="이름" description="실명">
          <Input />
        </Field>
        <Field label="별명" description="화면에 보이는 이름">
          <Input />
        </Field>
      </div>,
    );
    await expect
      .element(page.getByRole("textbox", { name: "이름" }))
      .toHaveAccessibleDescription("실명");
    await expect
      .element(page.getByRole("textbox", { name: "별명" }))
      .toHaveAccessibleDescription("화면에 보이는 이름");
  });

  test("required면 네이티브 required가 붙고, label의 *는 이름에 들어가지 않는다", async () => {
    await render(
      <Field label="이메일" required>
        <Input />
      </Field>,
    );
    const input = page.getByRole("textbox", { name: "이메일" });
    await expect.element(input).toHaveAccessibleName("이메일");
    await expect.element(input).toBeRequired();
    await expect.element(page.getByText("*")).toBeVisible();
  });

  test("disabled면 네이티브 disabled가 붙고 Field 루트에 data-disabled가 붙는다", async () => {
    await render(
      <Field label="이메일" disabled data-testid="field">
        <Input />
      </Field>,
    );
    await expect.element(page.getByRole("textbox", { name: "이메일" })).toBeDisabled();
    expect(page.getByTestId("field").element()).toHaveAttribute("data-disabled", "");
  });
});

describe("group 입력 자동 연결", () => {
  test("group 입력을 group 없이 넣어도 label이 aria-labelledby로 이름이 되고 <label for>가 남지 않는다", async () => {
    await render(
      <Field label="생일" data-testid="field">
        <SegmentInput />
      </Field>,
    );
    const group = page.getByRole("group", { name: "생일" });
    await expect.element(group).toBeInTheDocument();
    const root = page.getByTestId("field").element();
    expect(root.querySelector("label")).toBeNull();
    const labelId = group.element().getAttribute("aria-labelledby")!;
    expect(root.querySelector(`#${CSS.escape(labelId)}`)?.textContent).toBe("생일");
  });

  test("설명·오류·invalid·disabled·required 연결이 유지된다", async () => {
    await render(
      <Field
        label="생일"
        description="연-월-일로 씁니다."
        error="날짜를 확인하세요."
        disabled
        required
      >
        <SegmentInput />
      </Field>,
    );
    const group = page.getByRole("group", { name: "생일" });
    await expect
      .element(group)
      .toHaveAccessibleDescription("연-월-일로 씁니다. 날짜를 확인하세요.");
    await expect.element(group).toHaveAttribute("data-invalid", "");
    await expect.element(group).toHaveAttribute("data-disabled", "");
    expect(group.element()).not.toHaveAttribute("aria-invalid");
    const segment = page.getByRole("textbox", { name: "연" });
    await expect.element(segment).toHaveAttribute("aria-invalid", "true");
    await expect.element(segment).toBeDisabled();
    await expect.element(segment).toBeRequired();
  });

  test("htmlFor는 group의 id가 된다", async () => {
    await render(
      <Field label="생일" htmlFor="birthday">
        <SegmentInput />
      </Field>,
    );
    expect(page.getByRole("group", { name: "생일" }).element()).toHaveAttribute("id", "birthday");
  });

  test("group 입력이 빠지면 label이 다시 <label for>가 된다", async () => {
    function Toggle(): ReactElement {
      const [segment, setSegment] = useState(true);

      return (
        <>
          <Field label="날짜">{segment ? <SegmentInput /> : <Input />}</Field>
          <button type="button" onClick={() => setSegment(false)}>
            바꾸기
          </button>
        </>
      );
    }
    await render(<Toggle />);
    await expect.element(page.getByRole("group", { name: "날짜" })).toBeInTheDocument();

    await userEvent.click(page.getByRole("button", { name: "바꾸기" }));
    const input = page.getByRole("textbox", { name: "날짜" });
    await expect.element(input).toBeInTheDocument();
    expect(document.querySelector("label")?.htmlFor).toBe(input.element().id);
  });

  test("서버 HTML은 <label for>로 그리고, hydration 뒤 오류 없이 aria-labelledby 연결로 바뀐다", async () => {
    const app = (
      <Field label="생일">
        <SegmentInput />
      </Field>
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(app);
    document.body.append(container);
    expect(container.querySelector("label")).not.toBeNull();

    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(container, app, { onRecoverableError }));
    try {
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(container.querySelector("label")).toBeNull();
      await expect.element(page.getByRole("group", { name: "생일" })).toBeInTheDocument();
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });
});

describe("알리지 않는 입력은 <label for>로 연결된다", () => {
  test.each([
    ["Input", <Input key="input" />],
    ["Textarea", <Textarea key="textarea" />],
    ["NumberFormatInput", <NumberFormatInput key="number" />],
  ])("%s", async (_, control) => {
    await render(<Field label="값">{control}</Field>);
    const textbox = page.getByRole("textbox", { name: "값" });
    await expect.element(textbox).toBeInTheDocument();
    expect(document.querySelector("label")?.htmlFor).toBe(textbox.element().id);
    expect(textbox.element()).not.toHaveAttribute("aria-labelledby");
  });
});

describe("설명과 오류", () => {
  test("설명은 aria-describedby로 연결되고, 오류 상태가 아니면 aria-invalid가 없다", async () => {
    await render(
      <Field label="비밀번호" description="8자 이상 씁니다.">
        <Input type="password" />
      </Field>,
    );
    // password 입력창은 textbox 역할이 없어 label로 찾는다.
    const input = page.getByLabelText("비밀번호");
    await expect.element(input).toHaveAccessibleDescription("8자 이상 씁니다.");
    expect(input.element()).not.toHaveAttribute("aria-invalid");
    expect(input.element()).not.toHaveAttribute("data-invalid");
  });

  test("error가 있으면 오류 상태가 되고, 설명 다음에 오류 메시지를 읽는다", async () => {
    await render(
      <Field
        label="이메일"
        description="회사 메일을 씁니다."
        error="이메일 형식이 아닙니다."
        data-testid="field"
      >
        <Input defaultValue="tide" />
      </Field>,
    );
    const input = page.getByRole("textbox", { name: "이메일" });
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    await expect.element(input).toHaveAttribute("data-invalid", "");
    expect(page.getByTestId("field").element()).toHaveAttribute("data-invalid", "");
    await expect
      .element(input)
      .toHaveAccessibleDescription("회사 메일을 씁니다. 이메일 형식이 아닙니다.");
    await expect.element(page.getByText("이메일 형식이 아닙니다.")).toBeVisible();
    const icon = page.getByTestId("field").element().querySelector("svg");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  test("invalid={false}면 error가 있어도 숨기고 오류 상태가 아니다", async () => {
    await render(
      <Field label="이메일" error="이메일 형식이 아닙니다." invalid={false}>
        <Input />
      </Field>,
    );
    const input = page.getByRole("textbox", { name: "이메일" });
    expect(input.element()).not.toHaveAttribute("aria-invalid");
    await expect.element(input).not.toHaveAccessibleDescription();
    await expect.element(page.getByText("이메일 형식이 아닙니다.")).not.toBeInTheDocument();
  });

  test("invalid만 주면 오류 메시지 없이 오류 상태가 된다", async () => {
    await render(
      <Field label="이메일" invalid>
        <Input />
      </Field>,
    );
    const input = page.getByRole("textbox", { name: "이메일" });
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    await expect.element(input).not.toHaveAccessibleDescription();
  });

  test("오류를 고치면 aria-invalid와 오류 메시지가 사라진다", async () => {
    function EmailField(): ReactElement {
      const [value, setValue] = useState("");

      return (
        <Field label="이메일" error={value.includes("@") ? undefined : "@를 넣어 주세요."}>
          <Input value={value} onChange={(event) => setValue(event.target.value)} />
        </Field>
      );
    }
    await render(<EmailField />);
    const input = page.getByRole("textbox", { name: "이메일" });
    await expect.element(input).toHaveAttribute("aria-invalid", "true");

    await userEvent.fill(input, "a@b.c");
    await expect.element(input).toHaveValue("a@b.c");
    expect(input.element()).not.toHaveAttribute("aria-invalid");
    await expect.element(page.getByText("@를 넣어 주세요.")).not.toBeInTheDocument();
  });

  test("입력창에 직접 준 aria-describedby는 Field 연결 뒤에 이어 붙는다", async () => {
    await render(
      <div>
        <p id="hint">예: tide@example.com</p>
        <Field label="이메일" description="회사 메일을 씁니다.">
          <Input aria-describedby="hint" />
        </Field>
      </div>,
    );
    await expect
      .element(page.getByRole("textbox", { name: "이메일" }))
      .toHaveAccessibleDescription("회사 메일을 씁니다. 예: tide@example.com");
  });

  test("입력창에 직접 준 값이 Field 값보다 이긴다", async () => {
    await render(
      <Field label="이메일" error="오류" disabled required>
        <Input invalid={false} disabled={false} required={false} />
      </Field>,
    );
    const input = page.getByRole("textbox", { name: "이메일" });
    await expect.element(input).toBeEnabled();
    await expect.element(input).not.toBeRequired();
    expect(input.element()).not.toHaveAttribute("aria-invalid");
  });
});

describe("form", () => {
  test("Input·Textarea 값이 네이티브 form으로 제출된다", async () => {
    const submitted: FormData[] = [];
    await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted.push(new FormData(event.currentTarget));
        }}
      >
        <Field label="이름">
          <Input name="name" />
        </Field>
        <Field label="메모">
          <Textarea name="memo" defaultValue="안녕하세요" />
        </Field>
        <button type="submit">보내기</button>
      </form>,
    );
    await userEvent.fill(page.getByRole("textbox", { name: "이름" }), "타이드");
    await userEvent.click(page.getByRole("button", { name: "보내기" }));

    expect(submitted).toHaveLength(1);
    const data = submitted[0]!;
    expect(data.get("name")).toBe("타이드");
    expect(data.get("memo")).toBe("안녕하세요");
  });

  test("required가 비어 있으면 브라우저가 제출을 막는다", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    await render(
      <form onSubmit={onSubmit}>
        <Field label="이름" required>
          <Input name="name" />
        </Field>
        <button type="submit">보내기</button>
      </form>,
    );
    await userEvent.click(page.getByRole("button", { name: "보내기" }));
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.fill(page.getByRole("textbox", { name: "이름" }), "타이드");
    await userEvent.click(page.getByRole("button", { name: "보내기" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe("서버 HTML", () => {
  const controls: [string, boolean, () => ReactElement][] = [
    ["Input", false, () => <Input name="v" />],
    ["Textarea", false, () => <Textarea name="v" />],
    ["NumberFormatInput", false, () => <NumberFormatInput name="v" />],
    [
      "Select",
      false,
      () => (
        <Select name="v">
          <SelectItem value="apple">사과</SelectItem>
        </Select>
      ),
    ],
    [
      "Combobox",
      false,
      () => (
        <Combobox name="v">
          <ComboboxItem value="apple">사과</ComboboxItem>
        </Combobox>
      ),
    ],
    [
      "CheckboxGroup",
      true,
      () => (
        <CheckboxGroup>
          <Checkbox name="v" value="apple">
            사과
          </Checkbox>
        </CheckboxGroup>
      ),
    ],
    [
      "RadioGroup",
      true,
      () => (
        <RadioGroup name="v">
          <Radio value="apple">사과</Radio>
        </RadioGroup>
      ),
    ],
    ["DatePicker", false, () => <DatePicker name="v" />],
  ];

  test.each(controls)(
    "%s: 설명·오류·required 조합의 서버 HTML이 바뀌지 않는다",
    (_, group, control) => {
      const html = [
        renderToString(
          <Field label="값" group={group}>
            {control()}
          </Field>,
        ),
        renderToString(
          <Field label="값" group={group} description="설명" required>
            {control()}
          </Field>,
        ),
        renderToString(
          <Field label="값" group={group} description="설명" error="오류">
            {control()}
          </Field>,
        ),
        renderToString(
          <Field label="값" group={group} error="오류" invalid={false}>
            {control()}
          </Field>,
        ),
      ];
      expect(html).toMatchSnapshot();
    },
  );

  test.each(controls)("%s: noDefaultError를 줘도 서버 HTML이 같다", (_, group, control) => {
    const withoutProp = renderToString(
      <Field label="값" group={group} description="설명" error="오류">
        {control()}
      </Field>,
    );
    const withProp = renderToString(
      <Field label="값" group={group} description="설명" error="오류" noDefaultError>
        {control()}
      </Field>,
    );
    expect(withProp).toBe(withoutProp);
  });
});
