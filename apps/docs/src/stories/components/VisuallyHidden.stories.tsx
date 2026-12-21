import type { Meta, StoryObj } from "@storybook/react-vite";
import { VisuallyHidden } from "@tide-design/components";
import { XIcon } from "@tide-design/icons";

const meta = {
  title: "Component/VisuallyHidden",
  component: VisuallyHidden,
  // props 타입이 `ComponentProps<"span">` 별칭이라 react-docgen이 읽지 못해 표가 빈다. 자주 쓰는 prop만 적는다.
  argTypes: {
    children: {
      description: "보조 기술에 읽힐 텍스트.",
      control: "text",
      table: { type: { summary: "ReactNode" } },
    },
    className: {
      description: "기본 class(`sr-only`) 뒤에 붙는다.",
      control: false,
      table: { type: { summary: "string" } },
    },
  },
} satisfies Meta<typeof VisuallyHidden>;

export default meta;

type Story = StoryObj<typeof meta>;

// 주변 요소와 함께 쓰는 예시라 렌더된 JSX를 보인다(source.type "dynamic"). 링크가 가리키는 영역은 예시가 아니라 decorator에 둔다.

/** 아이콘만 있는 버튼에 접근 가능한 이름을 붙인다. */
export const IconButtonName: Story = {
  name: "아이콘 버튼에 이름 붙이기",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <button type="button">
      <XIcon />
      <VisuallyHidden>닫기</VisuallyHidden>
    </button>
  ),
};

/** 화면에서는 문맥으로 알 수 있는 정보를 보조 기술 사용자에게만 덧붙인다. */
export const SupplementLinkText: Story = {
  name: "링크 문맥 덧붙이기",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="flex flex-col gap-2">
        <Story />
        <p id="notice" className="text-body-sm text-muted">
          링크가 가리키는 공지사항 영역(예시)
        </p>
      </div>
    ),
  ],
  render: () => (
    <a href="#notice">
      더 보기<VisuallyHidden> - 공지사항</VisuallyHidden>
    </a>
  ),
};

/** Do: 아이콘 버튼의 이름을 VisuallyHidden으로 준다. */
export const DoNameIconButton: Story = {
  name: "Do: 아이콘 버튼에 이름을 준다",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <button type="button">
      <XIcon />
      <VisuallyHidden>알림 닫기</VisuallyHidden>
    </button>
  ),
};

/**
 * Don't: 이름 없는 아이콘 버튼. 스크린 리더는 "버튼"이라고만 읽는다.
 * 의도적으로 잘못된 예시라 이 story만 a11y 검사를 끈다.
 */
export const DontUnnamedIconButton: Story = {
  name: "Don't: 이름 없는 아이콘 버튼",
  parameters: {
    a11y: { test: "off" },
    controls: { disable: true },
    docs: { source: { type: "dynamic" } },
  },
  render: () => (
    <button type="button">
      <XIcon />
    </button>
  ),
};
