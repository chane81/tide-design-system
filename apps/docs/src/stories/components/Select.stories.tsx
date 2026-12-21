import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Field, Input, Select, SelectItem, SelectSection } from "@tide-design/components";
import { BikeIcon, BusIcon, CarIcon, PlaneIcon, TrainFrontIcon } from "@tide-design/icons";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import { inField } from "../../libs/inField";

// 열린 상태의 a11y를 보려고 목록이 있는 story는 play에서 트리거에 포커스하고 Enter로 연다.
// play는 Docs 페이지에서 돌지 않으므로 문서에서는 닫혀 있다.

const meta = {
  title: "Component/Select",
  component: Select,
  subcomponents: { SelectItem, SelectSection },
  argTypes: {
    children: { control: false, table: { type: { summary: "ReactNode" } } },
    onValueChange: { control: false },
    onOpenChange: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

// 감싸는 요소는 예시 코드에 나오지 않게 decorator에 둔다. 상태가 없는 비교 예시는 렌더된 JSX를 보인다(source.type "dynamic").
// 옵션 상수를 children으로 넣으면 Fragment까지 예시 코드에 나오므로 args 예시는 옵션을 render에 바로 적는다.

/** 트리거에 포커스하고 Enter로 연다. 고른 옵션(없으면 첫 옵션)이 키보드 위치(highlight)가 된다. */
async function open(canvasElement: HTMLElement, index = 0): Promise<void> {
  const body = within(canvasElement.ownerDocument.body);
  // 키보드 입력 방식으로 바꾸려고 Tab을 누른 뒤 트리거로 포커스를 옮긴다.
  await userEvent.tab();
  const triggers = canvasElement.querySelectorAll<HTMLButtonElement>('[aria-haspopup="listbox"]');
  triggers[index]?.focus();
  await userEvent.keyboard("{Enter}");
  const listbox = await body.findByRole("listbox");
  // 등장 전환(opacity 0에서 시작)은 listbox를 감싼 목록 요소에서 돈다. 끝난 뒤 본다.
  const popup = listbox.parentElement as HTMLElement;
  await Promise.all(popup.getAnimations().map((animation) => animation.finished));
  await expect(listbox).toBeVisible();
  await expect(listbox.querySelector("[data-highlighted]")).not.toBeNull();
}

const fruits = (
  <>
    <SelectItem value="apple">사과</SelectItem>
    <SelectItem value="banana">바나나</SelectItem>
    <SelectItem value="grape">포도</SelectItem>
    <SelectItem value="peach">복숭아</SelectItem>
  </>
);

/** 기본: Field 안의 Select. label·설명이 자동으로 연결된다. */
export const Basic: Story = {
  name: "기본",
  args: { name: "fruit", defaultValue: "banana" },
  decorators: [inField("w-72", { label: "과일", description: "하나를 고릅니다." })],
  render: (args) => (
    <Select {...args}>
      <SelectItem value="apple">사과</SelectItem>
      <SelectItem value="banana">바나나</SelectItem>
      <SelectItem value="grape">포도</SelectItem>
      <SelectItem value="peach">복숭아</SelectItem>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};

/** size: 같은 size의 Input·Button과 높이가 같다. */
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
        <div key={size} className="flex w-[28rem] items-center gap-2">
          <Select size={size} aria-label={`정렬 ${size}`} defaultValue="new" className="w-40">
            <SelectItem value="new">최신순</SelectItem>
            <SelectItem value="old">오래된순</SelectItem>
          </Select>
          <Input size={size} aria-label={`검색 ${size}`} placeholder="검색어" />
          <Button size={size}>검색</Button>
        </div>
      ))}
    </>
  ),
};

/** 묶음·아이콘·비활성 옵션. 고른 옵션은 배경과 체크 아이콘으로 보이고 트리거에도 아이콘이 보인다. */
export const Sections: Story = {
  name: "묶음·아이콘·비활성 옵션",
  args: { defaultValue: "train" },
  decorators: [inField("w-72", { label: "이동 수단" })],
  render: (args) => (
    <Select {...args}>
      <SelectSection heading="대중교통">
        <SelectItem value="bus">
          <BusIcon />
          버스
        </SelectItem>
        <SelectItem value="train">
          <TrainFrontIcon />
          기차
        </SelectItem>
        <SelectItem value="plane" disabled>
          <PlaneIcon />
          비행기(매진)
        </SelectItem>
      </SelectSection>
      <SelectSection heading="직접">
        <SelectItem value="car">
          <CarIcon />
          자동차
        </SelectItem>
        <SelectItem value="bike">
          <BikeIcon />
          자전거
        </SelectItem>
      </SelectSection>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};

// 자동 코드로 사용법이 드러나지 않아 따로 적는다. 아래 render와 props·값을 맞춘다.
const controlledCode = `import { Button, Field, Select, SelectItem } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [value, setValue] = useState<string | null>("grape");

  return (
    <>
      <Field label="과일">
        <Select value={value} onValueChange={setValue}>
          <SelectItem value="apple">사과</SelectItem>
          <SelectItem value="banana">바나나</SelectItem>
          <SelectItem value="grape">포도</SelectItem>
          <SelectItem value="peach">복숭아</SelectItem>
        </Select>
      </Field>
      <output>고른 값: {value ?? "없음"}</output>
      <Button onClick={() => setValue(null)}>비우기</Button>
    </>
  );
}`;

/** 제어: 고른 값을 상태로 갖고 화면에 보인다. 비우기는 `value={null}`이다. */
export const Controlled: Story = {
  name: "제어",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: controlledCode, language: "tsx" } },
  },
  render: function Controlled() {
    const [value, setValue] = useState<string | null>("grape");

    return (
      <div className="flex w-72 flex-col items-start gap-3">
        <Field label="과일">
          <Select value={value} onValueChange={setValue}>
            {fruits}
          </Select>
        </Field>
        <output className="text-body-sm text-muted">고른 값: {value ?? "없음"}</output>
        <Button size="sm" variant="ghost" color="neutral" onClick={() => setValue(null)}>
          비우기
        </Button>
      </div>
    );
  },
};

const inFormCode = `import { Button, Field, Select, SelectItem } from "@tide-design/components";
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
      <Field label="배송 지역" error="배송 지역을 고르세요." required>
        <Select name="region">
          <SelectItem value="seoul">서울</SelectItem>
          <SelectItem value="busan">부산</SelectItem>
          <SelectItem value="jeju">제주</SelectItem>
        </Select>
      </Field>
      <Field label="포장" disabled>
        <Select name="wrap" defaultValue="basic">
          <SelectItem value="basic">기본 포장</SelectItem>
          <SelectItem value="gift">선물 포장</SelectItem>
        </Select>
      </Field>
      <Button type="submit">주문</Button>
      <output>제출한 값: {submitted}</output>
    </form>
  );
}`;

/** 폼: `name`으로 고른 값이 제출된다. `required`면 비어 있을 때 제출이 막히고 트리거로 포커스가 온다. */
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
        <Field label="배송 지역" error="배송 지역을 고르세요." required>
          <Select name="region">
            <SelectItem value="seoul">서울</SelectItem>
            <SelectItem value="busan">부산</SelectItem>
            <SelectItem value="jeju">제주</SelectItem>
          </Select>
        </Field>
        <Field label="포장" disabled>
          <Select name="wrap" defaultValue="basic">
            <SelectItem value="basic">기본 포장</SelectItem>
            <SelectItem value="gift">선물 포장</SelectItem>
          </Select>
        </Field>
        <Button type="submit">주문</Button>
        <output className="text-body-sm text-muted">제출한 값: {submitted}</output>
      </form>
    );
  },
};

/** Do: label이 있고 옵션이 짧은 명사다. */
export const DoLabeled: Story = {
  name: "Do: label과 짧은 옵션",
  args: { defaultValue: "ko" },
  decorators: [inField("w-72", { label: "언어" })],
  render: (args) => (
    <Select {...args}>
      <SelectItem value="ko">한국어</SelectItem>
      <SelectItem value="en">English</SelectItem>
      <SelectItem value="ja">日本語</SelectItem>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};

/** Don't: 동작(실행)을 Select로 고르게 한다. 고른 값이 남고 폼 값처럼 읽힌다. 동작은 Menu로 둔다. */
export const DontActions: Story = {
  name: "Don't: 동작 실행",
  args: { "aria-label": "문서 동작", placeholder: "동작 고르기" },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Select {...args}>
      <SelectItem value="rename">이름 바꾸기</SelectItem>
      <SelectItem value="delete">삭제</SelectItem>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};
