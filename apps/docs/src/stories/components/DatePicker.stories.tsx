import { zodResolver } from "@hookform/resolvers/zod";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  DatePicker,
  Field,
  Input,
  Select,
  SelectItem,
  type DateUnavailableInfo,
} from "@tide-design/components";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";

import { inField } from "../../libs/inField";

// 열린 달력의 a11y를 보려고 몇몇 story는 play에서 칸을 누르고 Alt+↓로 달력에 들어간다. play는 Docs 페이지에서 돌지 않으므로 문서에서는 닫혀 있다.
// 오늘 날짜에 따라 화면이 바뀌지 않게 달력을 여는 story는 값을 준다.

const sizes = ["sm", "md", "lg"] as const;

const meta = {
  title: "Component/DatePicker",
  component: DatePicker,
  // react-docgen이 유니온·`Extract<...>` 별칭을 풀지 못한다. 선택지와 타입을 직접 적는다.
  argTypes: {
    size: {
      control: "inline-radio",
      options: sizes,
      table: { type: { summary: '"sm" | "md" | "lg"' }, defaultValue: { summary: '"md"' } },
    },
    value: { control: false, table: { type: { summary: "string | null" } } },
    defaultValue: { control: "text" },
    format: { control: "text", table: { defaultValue: { summary: '"yyyy-MM-dd"' } } },
    locale: { control: "text", table: { defaultValue: { summary: '"ko-KR"' } } },
    min: { control: "text" },
    max: { control: "text" },
    onValueChange: { control: false },
    onOpenChange: { control: false },
    isDateUnavailable: {
      control: false,
      table: {
        type: { summary: '"weekend" | (info: DateUnavailableInfo) => boolean' },
      },
    },
    invalid: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    disabled: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    readOnly: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    required: { control: "boolean", table: { defaultValue: { summary: "false" } } },
  },
} satisfies Meta<typeof DatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

// 감싸는 요소는 예시 코드에 나오지 않게 decorator에 둔다. 상태가 없는 비교 예시는 렌더된 JSX를 보인다(source.type "dynamic").

/** `index`번째 DatePicker의 첫 칸을 눌러 열고 Alt+↓로 grid에 들어간다. 등장 전환이 끝난 뒤 보이는지 본다. */
async function openCalendar(canvasElement: HTMLElement, index = 0): Promise<HTMLElement> {
  const groups = canvasElement.querySelectorAll('[role="group"]:has([role="spinbutton"])');
  const segment = groups[index]?.querySelector<HTMLElement>('[role="spinbutton"]');
  if (!segment) throw new Error(`${index}번째 DatePicker가 없다`);
  await userEvent.click(segment);
  const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog");
  await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
  await waitFor(() => expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true));
  // 등장 전환(opacity 0에서 시작)이 끝난 뒤 본다.
  await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
  await expect(dialog).toBeVisible();

  return dialog;
}

/** 기본: Field 안의 DatePicker. 칸에 치거나, 입력 칸을 누르면 함께 열리는 달력에서 고른다. */
export const Basic: Story = {
  name: "기본",
  args: { name: "departure", defaultValue: "2026-12-04" },
  decorators: [
    inField("w-64", { label: "출발일", description: "연·월·일을 치거나 달력에서 고릅니다." }),
  ],
  play: async ({ canvasElement }) => {
    const dialog = await openCalendar(canvasElement);
    await expect(dialog.ownerDocument.activeElement?.textContent).toBe("4");
  },
};

/** format: 칸 순서와 구분자만 바꾼다. 값과 제출 형식은 늘 `YYYY-MM-DD`다. */
export const Formats: Story = {
  name: "format",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <div className="grid w-64 gap-4">
      <Field label="기본(yyyy-MM-dd)">
        <DatePicker defaultValue="2026-12-04" />
      </Field>
      <Field label="yyyy.MM.dd">
        <DatePicker defaultValue="2026-12-04" format="yyyy.MM.dd" />
      </Field>
      <Field label="yyyy/MM/dd">
        <DatePicker defaultValue="2026-12-04" format="yyyy/MM/dd" />
      </Field>
      <Field label="dd.MM.yyyy">
        <DatePicker defaultValue="2026-12-04" format="dd.MM.yyyy" />
      </Field>
    </div>
  ),
};

/** locale: 달력 제목·요일·주 시작과 스크린리더 문구만 바꾼다. 칸 순서는 `format`을 따른다. */
export const Locales: Story = {
  name: "locale",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <div className="grid w-64 gap-4">
      <Field label="영어(en-US)">
        <DatePicker defaultValue="2026-12-04" locale="en-US" />
      </Field>
      <Field label="월요일 시작(ko-KR-u-fw-mon)">
        <DatePicker defaultValue="2026-12-04" locale="ko-KR-u-fw-mon" />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const dialog = await openCalendar(canvasElement, 1);
    const weekdays = [...dialog.querySelectorAll("thead th")].map((cell) => cell.textContent);
    await expect(weekdays[0]).toBe("월");
  },
};

/** 선택 제한: `min`·`max` 밖의 날(25일~)과 `isDateUnavailable: "weekend"`가 막은 토·일은 고를 수 없다. */
export const Limits: Story = {
  name: "선택 제한",
  args: {
    defaultValue: "2026-12-04",
    min: "2026-12-01",
    max: "2026-12-24",
    isDateUnavailable: "weekend",
  },
  decorators: [
    inField("w-64", { label: "배송 희망일", description: "12월 1일~24일 평일만 고릅니다." }),
  ],
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
  },
};

const holidays = new Set(["2026-12-25", "2027-01-01"]);
// 3은 수요일이다. dayOfWeek는 locale과 무관하게 0이 일요일이다.
const isClosed = ({ date, isWeekend, dayOfWeek }: DateUnavailableInfo): boolean =>
  isWeekend || dayOfWeek === 3 || holidays.has(date);

const closedDaysCode = `import { DatePicker, Field, type DateUnavailableInfo } from "@tide-design/components";

const holidays = new Set(["2026-12-25", "2027-01-01"]);
// 3은 수요일이다. dayOfWeek는 locale과 무관하게 0이 일요일이다.
const isClosed = ({ date, isWeekend, dayOfWeek }: DateUnavailableInfo): boolean =>
  isWeekend || dayOfWeek === 3 || holidays.has(date);

export function Example() {
  return (
    <Field label="방문 예약일" description="주말, 매주 수요일, 공휴일(12월 25일, 1월 1일)은 쉽니다.">
      <DatePicker defaultValue="2026-12-24" isDateUnavailable={isClosed} />
    </Field>
  );
}`;

/** 휴무일: 함수가 받는 객체의 `isWeekend`로 주말, `dayOfWeek`로 매주 수요일, `date`로 공휴일을 막는다. */
export const ClosedDays: Story = {
  name: "주말·정기 휴무·공휴일 막기",
  parameters: { docs: { source: { code: closedDaysCode, language: "tsx" } } },
  args: { defaultValue: "2026-12-24", isDateUnavailable: isClosed },
  decorators: [
    inField("w-64", {
      label: "방문 예약일",
      description: "주말, 매주 수요일, 공휴일(12월 25일, 1월 1일)은 쉽니다.",
    }),
  ],
  play: async ({ canvasElement }) => {
    const dialog = await openCalendar(canvasElement);
    const day = (label: string): HTMLElement => within(dialog).getByText(label, { exact: true });
    await expect(day("25")).toHaveAttribute("data-unavailable");
    await expect(day("23")).toHaveAttribute("data-unavailable");
    await expect(day("24")).not.toHaveAttribute("data-unavailable");
  },
};

/** 연도·월 화면: 달력 제목의 연도를 누르면 10년 묶음, 월을 누르면 12달이 보인다. 값이 있으면 고른 해·달이 칸에 바로 들어간다. */
export const YearMonthView: Story = {
  name: "연도·월 화면",
  args: { defaultValue: "2026-12-04", min: "2024-03-10" },
  decorators: [
    inField("w-64", { label: "생일", description: "제목의 연도·월을 눌러 바꿔 봅니다." }),
  ],
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('[role="group"]:has([role="spinbutton"])');
    const dialog = await openCalendar(canvasElement);
    const pick = async (label: string): Promise<void> =>
      userEvent.click(within(within(dialog).getByRole("grid")).getByText(label, { exact: true }));

    await userEvent.click(within(dialog).getByRole("button", { name: "12월, 월 고르기" }));
    await pick("6월");
    await waitFor(() => expect(group?.textContent).toBe("2026-06-04"));

    await userEvent.click(within(dialog).getByRole("button", { name: "2026년, 연도 고르기" }));
    await pick("2025");
    await waitFor(() => expect(group?.textContent).toBe("2025-06-04"));
    await expect(within(dialog).getByRole("grid", { name: "월, 2025년" })).toBeVisible();

    await userEvent.click(within(dialog).getByRole("button", { name: "2025년, 연도 고르기" }));
    await waitFor(() =>
      expect(within(dialog).getByRole("grid", { name: "연도, 2020-2029" })).toBeVisible(),
    );
    await expect(dialog.ownerDocument.activeElement?.textContent).toBe("2025");
  },
};

/**
 * Field와 오류: Field의 설명·오류·필수가 그대로 연결된다. `group`을 주지 않아도 된다.
 * 앱 `error`가 없으면 막힌 날·범위 밖 입력에 DatePicker의 기본 오류 문구가 보인다.
 */
export const InFieldError: Story = {
  name: "Field와 오류",
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-64 flex-col gap-6">
      <Field
        label="생년월일"
        description="주민등록상 날짜를 넣습니다."
        error="생년월일을 넣으세요."
        required
      >
        <DatePicker name="birthday" />
      </Field>
      <Field label="배송 희망일" description="평일만 고릅니다.">
        <DatePicker name="delivery" defaultValue="2026-12-04" isDateUnavailable="weekend" />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "배송 희망일" });
    const day = within(group).getAllByRole("spinbutton").at(-1);
    if (!day) throw new Error("일 칸이 없다");

    // 금요일(4일)에서 하루 올려 토요일을 치고, 포커스를 밖으로 보낸다.
    await userEvent.click(day);
    await userEvent.keyboard("{ArrowUp}");
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvasElement);
    await expect(await canvas.findByText("선택한 날짜를 사용할 수 없습니다.")).toBeVisible();
  },
};

/** disabled·readOnly: disabled는 칸을 막고 달력을 열지 않으며 제출하지 않는다. readOnly는 읽고 제출만 한다. */
export const States: Story = {
  name: "disabled·readOnly",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <div className="grid w-64 gap-4">
      <Field label="disabled" disabled>
        <DatePicker defaultValue="2026-12-04" />
      </Field>
      <Field label="readOnly">
        <DatePicker defaultValue="2026-12-04" readOnly />
      </Field>
    </div>
  ),
};

/** size: 같은 size의 Input·Select·Button과 높이가 같다. */
export const Sizes: Story = {
  name: "size",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <div className="flex flex-col gap-3">
      {sizes.map((size) => (
        <div key={size} className="flex w-[36rem] items-center gap-2">
          <DatePicker size={size} aria-label={`날짜 ${size}`} className="w-48" />
          <Select size={size} aria-label={`정렬 ${size}`} defaultValue="new" className="w-32">
            <SelectItem value="new">최신순</SelectItem>
            <SelectItem value="old">오래된순</SelectItem>
          </Select>
          <Input size={size} aria-label={`메모 ${size}`} placeholder="메모" className="w-32" />
          <Button size={size}>검색</Button>
        </div>
      ))}
    </div>
  ),
};

// 이름이 Code로 끝나는 상수는 자동 코드로 사용법이 드러나지 않아 따로 적은 예시 코드다. 아래 render와 props·값을 맞춘다.
const controlledCode = `import { Button, DatePicker, Field } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [value, setValue] = useState<string | null>("2026-12-04");

  return (
    <>
      <Field label="출발일">
        <DatePicker value={value} onValueChange={setValue} format="yyyy.MM.dd" />
      </Field>
      <output>값: {value ?? "null"}</output>
      <Button onClick={() => setValue("2026-12-25")}>12월 25일로 바꾸기</Button>
      <Button onClick={() => setValue(null)}>비우기</Button>
    </>
  );
}`;

/** 제어: 값을 상태로 갖는다. 화면은 `format`대로, 값은 ISO 문자열이다. */
export const Controlled: Story = {
  name: "제어",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: controlledCode, language: "tsx" } },
  },
  render: function Controlled() {
    const [value, setValue] = useState<string | null>("2026-12-04");

    return (
      <div className="flex w-64 flex-col items-start gap-3">
        <Field label="출발일">
          <DatePicker value={value} onValueChange={setValue} format="yyyy.MM.dd" />
        </Field>
        <output className="text-body-sm text-muted">값: {value ?? "null"}</output>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" color="neutral" onClick={() => setValue("2026-12-25")}>
            12월 25일로 바꾸기
          </Button>
          <Button size="sm" variant="ghost" color="neutral" onClick={() => setValue(null)}>
            비우기
          </Button>
        </div>
      </div>
    );
  },
};

const inFormCode = `import { Button, DatePicker, Field } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [submitted, setSubmitted] = useState("아직 없음");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const entries = [...new FormData(event.currentTarget)];
        setSubmitted(entries.map(([key, value]) => \`\${key}=\${String(value)}\`).join("&"));
      }}
    >
      <Field label="체크인" error="체크인 날짜를 넣으세요." required>
        <DatePicker name="checkIn" format="dd.MM.yyyy" defaultValue="2026-12-24" />
      </Field>
      <Button type="submit">예약</Button>
      <Button type="reset">되돌리기</Button>
      <output>제출한 값: {submitted}</output>
    </form>
  );
}`;

/** 폼 제출: `name`으로 ISO 값이 제출된다. `required`면 비었을 때 제출이 막히고 첫 칸으로 포커스가 간다. */
export const InForm: Story = {
  name: "폼 제출",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: inFormCode, language: "tsx" } },
  },
  render: function InForm() {
    const [submitted, setSubmitted] = useState("아직 없음");

    return (
      <form
        className="flex w-64 flex-col items-start gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const entries = [...new FormData(event.currentTarget)];
          setSubmitted(entries.map(([key, value]) => `${key}=${String(value)}`).join("&"));
        }}
      >
        <Field label="체크인" error="체크인 날짜를 넣으세요." required>
          <DatePicker name="checkIn" format="dd.MM.yyyy" defaultValue="2026-12-24" />
        </Field>
        <div className="flex gap-2">
          <Button type="submit">예약</Button>
          <Button type="reset" variant="ghost" color="neutral">
            되돌리기
          </Button>
        </div>
        <output className="text-body-sm text-muted">제출한 값: {submitted}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "예약" }));
    await expect(canvas.getByText("제출한 값: checkIn=2026-12-24")).toBeInTheDocument();
  },
};

const visitMin = "2026-12-07";

// 날짜만 있는 ISO 문자열은 UTC 자정으로 읽히므로 getUTCDay로 요일을 본다.
const isWeekendIso = (value: string): boolean => [0, 6].includes(new Date(value).getUTCDay());

const visitSchema = z.object({
  visit: z
    .string()
    .nullable()
    .refine((value) => value !== null, { error: "방문일을 고르세요.", abort: true })
    .refine((value) => value === null || value >= visitMin, {
      error: "12월 7일부터 예약할 수 있습니다.",
    })
    .refine((value) => value === null || !isWeekendIso(value), {
      error: "주말은 예약할 수 없습니다.",
    }),
});

const reactHookFormCode = `import { zodResolver } from "@hookform/resolvers/zod";
import { Button, DatePicker, Field } from "@tide-design/components";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

const visitMin = "2026-12-07";
const isWeekendIso = (value: string) => [0, 6].includes(new Date(value).getUTCDay());

const schema = z.object({
  visit: z
    .string()
    .nullable()
    .refine((value) => value !== null, { error: "방문일을 고르세요.", abort: true })
    .refine((value) => value === null || value >= visitMin, {
      error: "12월 7일부터 예약할 수 있습니다.",
    })
    .refine((value) => value === null || !isWeekendIso(value), {
      error: "주말은 예약할 수 없습니다.",
    }),
});

export function Example() {
  const [submitted, setSubmitted] = useState("아직 없음");
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { visit: null },
  });

  return (
    // 브라우저 검증이 막힌 날 제출을 먼저 막지 않게 noValidate를 준다.
    <form noValidate onSubmit={handleSubmit((data) => setSubmitted(data.visit ?? ""))}>
      <Controller
        control={control}
        name="visit"
        render={({ field, fieldState }) => (
          <Field label="방문일" error={fieldState.error?.message} noDefaultError required>
            <DatePicker
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              min={visitMin}
              isDateUnavailable="weekend"
            />
          </Field>
        )}
      />
      <Button type="submit">예약</Button>
      <output>제출한 값: {submitted}</output>
    </form>
  );
}`;

/**
 * react-hook-form·zod: `Controller`로 묶고 zod 문구를 Field `error`로 준다. `noDefaultError`로 DatePicker 기본 문구를 끈다.
 * 달력의 `min`·`isDateUnavailable`와 zod 규칙을 같게 둔다. 제출이 실패하면 react-hook-form이 `ref.focus()`로 첫 칸에 포커스한다.
 */
export const WithReactHookForm: Story = {
  name: "react-hook-form·zod",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: reactHookFormCode, language: "tsx" } },
  },
  render: function WithReactHookForm() {
    const [submitted, setSubmitted] = useState("아직 없음");
    const { control, handleSubmit } = useForm({
      resolver: zodResolver(visitSchema),
      defaultValues: { visit: null },
    });

    return (
      <form
        noValidate
        className="flex w-64 flex-col items-start gap-3"
        onSubmit={handleSubmit((data) => setSubmitted(data.visit ?? ""))}
      >
        <Controller
          control={control}
          name="visit"
          render={({ field, fieldState }) => (
            <Field
              label="방문일"
              description="평일만 예약합니다."
              error={fieldState.error?.message}
              noDefaultError
              required
              className="w-full"
            >
              <DatePicker
                ref={field.ref}
                value={field.value}
                onValueChange={field.onChange}
                min={visitMin}
                isDateUnavailable="weekend"
              />
            </Field>
          )}
        />
        <Button type="submit">예약</Button>
        <output className="text-body-sm text-muted">제출한 값: {submitted}</output>
      </form>
    );
  },
};

/** 「react-hook-form·zod」의 제출 흐름 검사. 문서에서 자동 입력이 보이지 않게 사이드바·문서에서는 숨긴다. */
export const WithReactHookFormFlow: Story = {
  ...WithReactHookForm,
  name: "react-hook-form·zod 흐름",
  tags: ["!dev", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const group = canvas.getByRole("group", { name: "방문일" });
    const segment = (name: string): HTMLElement =>
      within(group).getByRole("spinbutton", { name: new RegExp(`^${name},`) });
    const submit = async (): Promise<void> => {
      await userEvent.click(canvas.getByRole("button", { name: "예약" }));
    };
    const closeCalendar = async (): Promise<void> => {
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    };

    // (a) 비운 채 제출: zod 필수 문구, 포커스는 첫 칸
    await submit();
    await expect(await canvas.findByText("방문일을 고르세요.")).toBeVisible();
    await waitFor(() => expect(segment("년")).toHaveFocus());
    await closeCalendar();

    // (b) 토요일(12월 12일)을 쳐서 넣고 제출: zod 주말 문구만, Tide 기본 문구는 없다
    for (const [name, digits] of [
      ["년", "2026"],
      ["월", "12"],
      ["일", "12"],
    ] as const) {
      await userEvent.click(segment(name));
      await userEvent.keyboard(digits);
    }
    await closeCalendar();
    await waitFor(() => expect(group).toHaveTextContent("2026-12-12"));
    await submit();
    await expect(await canvas.findByText("주말은 예약할 수 없습니다.")).toBeVisible();
    await expect(canvas.queryByText("선택한 날짜를 사용할 수 없습니다.")).toBeNull();
    await expect(group).toHaveAttribute("data-invalid", "");
    await waitFor(() => expect(segment("년")).toHaveFocus());
    await closeCalendar();

    // (c) 평일(12월 14일 월요일)로 고치고 제출: ISO 값이 보인다
    await userEvent.click(segment("일"));
    await userEvent.keyboard("14");
    await closeCalendar();
    await submit();
    await expect(await canvas.findByText("제출한 값: 2026-12-14")).toBeVisible();
    await expect(canvas.queryByText("주말은 예약할 수 없습니다.")).toBeNull();
  },
};
