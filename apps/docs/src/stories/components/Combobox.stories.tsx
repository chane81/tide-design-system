import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Combobox,
  ComboboxItem,
  ComboboxSection,
  Field,
  Input,
  Select,
  SelectItem,
} from "@tide-design/components";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import { inField } from "../../libs/inField";

// 열린 상태의 a11y를 보려고 목록이 있는 story는 play에서 입력에 포커스하고 ↓로 연다.
// play는 Docs 페이지에서 돌지 않으므로 문서에서는 닫혀 있다.

const meta = {
  title: "Component/Combobox",
  component: Combobox,
  subcomponents: { ComboboxItem, ComboboxSection },
  argTypes: {
    children: { control: false, table: { type: { summary: "ReactNode" } } },
    onValueChange: { control: false },
    onOpenChange: { control: false },
    emptyMessage: { control: "text" },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Combobox>;

export default meta;

type Story = StoryObj<typeof meta>;

// 감싸는 요소는 예시 코드에 나오지 않게 decorator에 둔다. 상태가 없는 비교 예시는 렌더된 JSX를 보인다(source.type "dynamic").

/** 입력에 포커스하고 글자를 치거나(없으면 ↓로) 목록을 연다. 첫 옵션이 가상 포커스(highlight)가 된다. */
async function open(canvasElement: HTMLElement, text = "", index = 0): Promise<void> {
  const body = within(canvasElement.ownerDocument.body);
  // 키보드 입력 방식으로 바꾸려고 Tab을 누른 뒤 입력으로 포커스를 옮긴다.
  await userEvent.tab();
  const inputs = canvasElement.querySelectorAll<HTMLInputElement>('[role="combobox"]');
  inputs[index]?.focus();
  if (text) await userEvent.keyboard(text);
  await userEvent.keyboard("{ArrowDown}");
  const listbox = await body.findByRole("listbox");
  // 등장 전환(opacity 0에서 시작)은 listbox를 감싼 목록 요소에서 돈다. 끝난 뒤 본다.
  const popup = listbox.parentElement as HTMLElement;
  await Promise.all(popup.getAnimations().map((animation) => animation.finished));
  await expect(listbox).toBeVisible();
}

const countries = (
  <>
    <ComboboxItem value="kr">대한민국</ComboboxItem>
    <ComboboxItem value="jp">일본</ComboboxItem>
    <ComboboxItem value="cn">중국</ComboboxItem>
    <ComboboxItem value="tw">대만</ComboboxItem>
    <ComboboxItem value="vn">베트남</ComboboxItem>
    <ComboboxItem value="th">태국</ComboboxItem>
    <ComboboxItem value="us">미국</ComboboxItem>
    <ComboboxItem value="ca">캐나다</ComboboxItem>
    <ComboboxItem value="gb">영국</ComboboxItem>
    <ComboboxItem value="fr">프랑스</ComboboxItem>
    <ComboboxItem value="de">독일</ComboboxItem>
    <ComboboxItem value="au">호주</ComboboxItem>
  </>
);

// 상수를 children으로 넣으면 Fragment까지 예시 코드에 나오므로 옵션을 render에 바로 적는다.
const renderCountries: Story["render"] = (args) => (
  <Combobox {...args}>
    <ComboboxItem value="kr">대한민국</ComboboxItem>
    <ComboboxItem value="jp">일본</ComboboxItem>
    <ComboboxItem value="cn">중국</ComboboxItem>
    <ComboboxItem value="tw">대만</ComboboxItem>
    <ComboboxItem value="vn">베트남</ComboboxItem>
    <ComboboxItem value="th">태국</ComboboxItem>
    <ComboboxItem value="us">미국</ComboboxItem>
    <ComboboxItem value="ca">캐나다</ComboboxItem>
    <ComboboxItem value="gb">영국</ComboboxItem>
    <ComboboxItem value="fr">프랑스</ComboboxItem>
    <ComboboxItem value="de">독일</ComboboxItem>
    <ComboboxItem value="au">호주</ComboboxItem>
  </Combobox>
);

/** 기본: Field 안의 Combobox. 글자를 치면 거른 목록이 열린다. */
export const Basic: Story = {
  name: "기본",
  args: { name: "country", placeholder: "국가 이름" },
  decorators: [inField("w-72", { label: "국가", description: "이름 일부를 쳐서 찾습니다." })],
  render: renderCountries,
  play: async ({ canvasElement }) => {
    await open(canvasElement, "대");
    const body = within(canvasElement.ownerDocument.body);
    await expect(body.getAllByRole("option")).toHaveLength(2);
    await expect(body.getByRole("listbox").querySelector("[data-highlighted]")).not.toBeNull();
  },
};

/** size: 같은 size의 Input·Select·Button과 높이가 같다. */
export const Sizes: Story = {
  name: "size",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="flex flex-col gap-3">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} className="flex w-[36rem] items-center gap-2">
          <Combobox size={size} aria-label={`국가 ${size}`} className="w-48">
            <ComboboxItem value="kr">대한민국</ComboboxItem>
            <ComboboxItem value="jp">일본</ComboboxItem>
          </Combobox>
          <Select size={size} aria-label={`정렬 ${size}`} defaultValue="new" className="w-32">
            <SelectItem value="new">최신순</SelectItem>
            <SelectItem value="old">오래된순</SelectItem>
          </Select>
          <Input size={size} aria-label={`메모 ${size}`} placeholder="메모" className="w-32" />
          <Button size={size}>검색</Button>
        </div>
      ))}
    </>
  ),
};

/** 결과 없음: 거른 결과가 없으면 목록이 닫히지 않고 `emptyMessage`가 보인다. */
export const Empty: Story = {
  name: "결과 없음",
  args: { emptyMessage: "일치하는 국가가 없습니다" },
  decorators: [inField("w-72", { label: "국가" })],
  render: renderCountries,
  play: async ({ args, canvasElement }) => {
    await userEvent.tab();
    canvasElement.querySelector<HTMLInputElement>('[role="combobox"]')?.focus();
    await userEvent.keyboard("없는나라");
    const body = within(canvasElement.ownerDocument.body);
    const message = await body.findByText(String(args.emptyMessage));
    // 등장 전환(opacity 0에서 시작)은 문구를 감싼 목록 요소에서 돈다. 끝난 뒤 본다.
    const popup = message.parentElement as HTMLElement;
    await Promise.all(popup.getAnimations().map((animation) => animation.finished));
    await expect(message).toBeVisible();
  },
};

/** 묶음과 비활성 옵션. 거른 뒤 남은 옵션이 없는 묶음은 빠진다. */
export const Sections: Story = {
  name: "묶음·비활성 옵션",
  args: { defaultValue: "icn" },
  decorators: [inField("w-72", { label: "공항" })],
  render: (args) => (
    <Combobox {...args}>
      <ComboboxSection heading="국내">
        <ComboboxItem value="icn">인천</ComboboxItem>
        <ComboboxItem value="gmp">김포</ComboboxItem>
        <ComboboxItem value="pus">김해</ComboboxItem>
        <ComboboxItem value="cju" disabled>
          제주(운항 중지)
        </ComboboxItem>
      </ComboboxSection>
      <ComboboxSection heading="해외">
        <ComboboxItem value="nrt">나리타</ComboboxItem>
        <ComboboxItem value="hnd">하네다</ComboboxItem>
        <ComboboxItem value="kix">간사이</ComboboxItem>
      </ComboboxSection>
    </Combobox>
  ),
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};

// 자동 코드로 사용법이 드러나지 않아 따로 적는다. 옵션만 줄이고 아래 render와 props·값을 맞춘다.
const controlledCode = `import { Button, Combobox, ComboboxItem, Field } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [value, setValue] = useState<string | null>("jp");

  return (
    <>
      <Field label="국가">
        <Combobox value={value} onValueChange={setValue}>
          <ComboboxItem value="kr">대한민국</ComboboxItem>
          <ComboboxItem value="jp">일본</ComboboxItem>
          <ComboboxItem value="fr">프랑스</ComboboxItem>
        </Combobox>
      </Field>
      <output>고른 값: {value ?? "없음"}</output>
      <Button onClick={() => setValue("fr")}>프랑스로 바꾸기</Button>
    </>
  );
}`;

/** 제어: 고른 값을 상태로 갖고 화면에 보인다. 입력을 모두 지우면 `null`이 된다. */
export const Controlled: Story = {
  name: "제어",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: controlledCode, language: "tsx" } },
  },
  render: function Controlled() {
    const [value, setValue] = useState<string | null>("jp");

    return (
      <div className="flex w-72 flex-col items-start gap-3">
        <Field label="국가">
          <Combobox value={value} onValueChange={setValue}>
            {countries}
          </Combobox>
        </Field>
        <output className="text-body-sm text-muted">고른 값: {value ?? "없음"}</output>
        <Button size="sm" variant="ghost" color="neutral" onClick={() => setValue("fr")}>
          프랑스로 바꾸기
        </Button>
      </div>
    );
  },
};

const inFormCode = `import { Button, Combobox, ComboboxItem, Field } from "@tide-design/components";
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
      <Field label="배송 국가" error="배송 국가를 고르세요." required>
        <Combobox name="country">
          <ComboboxItem value="kr">대한민국</ComboboxItem>
          <ComboboxItem value="jp">일본</ComboboxItem>
        </Combobox>
      </Field>
      <Field label="통화" disabled>
        <Combobox name="currency" defaultValue="krw">
          <ComboboxItem value="krw">원(KRW)</ComboboxItem>
          <ComboboxItem value="usd">달러(USD)</ComboboxItem>
        </Combobox>
      </Field>
      <Button type="submit">주문</Button>
      <output>제출한 값: {submitted}</output>
    </form>
  );
}`;

/** 폼: `name`으로 고른 옵션의 value가 제출된다. `required`면 비어 있을 때 제출이 막히고 입력으로 포커스가 온다. */
export const InForm: Story = {
  name: "폼 제출과 오류",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: inFormCode, language: "tsx" } },
  },
  render: function InForm() {
    const [submitted, setSubmitted] = useState("아직 없음");

    return (
      <form
        className="flex w-72 flex-col items-start gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const entries = [...new FormData(event.currentTarget)];
          setSubmitted(entries.map(([key, value]) => `${key}=${String(value)}`).join("&"));
        }}
      >
        <Field label="배송 국가" error="배송 국가를 고르세요." required>
          <Combobox name="country">{countries}</Combobox>
        </Field>
        <Field label="통화" disabled>
          <Combobox name="currency" defaultValue="krw">
            <ComboboxItem value="krw">원(KRW)</ComboboxItem>
            <ComboboxItem value="usd">달러(USD)</ComboboxItem>
          </Combobox>
        </Field>
        <Button type="submit">주문</Button>
        <output className="text-body-sm text-muted">제출한 값: {submitted}</output>
      </form>
    );
  },
};

/** Do: 옵션이 많아 찾아야 하는 목록에 쓴다. */
export const DoManyOptions: Story = {
  name: "Do: 많은 옵션 찾기",
  decorators: [inField("w-72", { label: "국가", description: "이름 일부를 쳐서 찾습니다." })],
  render: renderCountries,
  play: async ({ canvasElement }) => {
    await open(canvasElement, "국");
  },
};

/** Don't: 옵션 몇 개뿐인 목록을 Combobox로 둔다. 칠 일이 없으므로 Select나 RadioGroup이 낫다. */
export const DontFewOptions: Story = {
  name: "Don't: 옵션 몇 개",
  decorators: [inField("w-72", { label: "정렬" })],
  render: (args) => (
    <Combobox {...args}>
      <ComboboxItem value="new">최신순</ComboboxItem>
      <ComboboxItem value="old">오래된순</ComboboxItem>
    </Combobox>
  ),
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};
