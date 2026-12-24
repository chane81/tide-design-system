import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, IconButton } from "@tide-design/components";
import { CircleCheckIcon, PlusIcon, SearchIcon, TrashIcon, XIcon } from "@tide-design/icons";

import { IconSearch } from "../../components/IconSearch/index";

const meta = {
  title: "Foundation/아이콘",
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const row = { display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" } as const;
const cell = { display: "flex", flexDirection: "column", alignItems: "center", gap: 8 } as const;

// 감싸는 요소는 예시 코드에 나오지 않게 decorator에 둔다. 예시는 렌더된 JSX를 보인다(source.type "dynamic").
const example = { controls: { disable: true }, docs: { source: { type: "dynamic" } } } as const;

// 칸마다 붙는 배치와 크기 글자는 문서용이라 자동 코드 대신 아이콘만 적는다. 아래 render와 props·값을 맞춘다.
const sizesCode = `import { PlusIcon } from "@tide-design/icons";

export function Example() {
  return (
    <>
      <PlusIcon size={14} />
      <PlusIcon size={16} />
      <PlusIcon size={20} />
      <PlusIcon size={24} />
    </>
  );
}`;

/** 크기 규칙 표의 값(14·16·20·24px). 렌더된 선 두께는 크기와 무관하게 1.5px다. */
export const Sizes: Story = {
  name: "크기",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: sizesCode, language: "tsx" } },
  },
  decorators: [
    (Story) => (
      <div style={row}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      {[14, 16, 20, 24].map((size) => (
        <div key={size} style={cell}>
          <PlusIcon size={size} />
          <span style={{ fontSize: 12 }}>{size}px</span>
        </div>
      ))}
    </>
  ),
};

// 글자 굵기를 맞춘 배치와 설명 글자는 문서용이라 자동 코드 대신 아이콘만 적는다. 아래 render와 props·값을 맞춘다.
const strokeWidthsCode = `import { SearchIcon } from "@tide-design/icons";

export function Example() {
  return (
    <>
      <SearchIcon />
      <SearchIcon strokeWidth={2} />
    </>
  );
}`;

/** 기본은 1.5px, 강조할 때(굵은 글자 옆 등)는 2px. */
export const StrokeWidths: Story = {
  name: "선 두께",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: strokeWidthsCode, language: "tsx" } },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", gap: 12 }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: 14,
          fontWeight: 400,
        }}
      >
        <SearchIcon />
        기본: strokeWidth 1.5
      </span>
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        <SearchIcon strokeWidth={2} />
        강조(굵은 글자 옆): strokeWidth 2
      </span>
    </>
  ),
};

/** 텍스트 옆 아이콘은 장식용이다. 기본값 그대로 두면 보조 기술에서 숨는다. */
export const Decorative: Story = {
  name: "장식용 아이콘",
  parameters: example,
  render: () => (
    <Button variant="outline" color="neutral" startIcon={<TrashIcon />}>
      삭제
    </Button>
  ),
};

/** 아이콘만으로 의미를 전할 때는 aria-label로 이름을 준다. role="img"가 붙는다. */
export const Named: Story = {
  name: "이름 있는 아이콘",
  parameters: example,
  decorators: [
    (Story) => (
      <p style={{ display: "inline-flex", alignItems: "center", gap: 6, margin: 0 }}>
        <Story />
      </p>
    ),
  ],
  render: () => (
    <>
      <CircleCheckIcon aria-label="완료" />
      배포 작업
    </>
  ),
};

/** 아이콘만 있는 버튼은 버튼에 이름을 준다. 안의 아이콘은 장식용으로 둔다. */
export const IconOnlyButton: Story = {
  name: "아이콘만 있는 버튼",
  parameters: example,
  render: () => (
    <IconButton variant="ghost" color="neutral" aria-label="닫기">
      <XIcon />
    </IconButton>
  ),
};

// 모든 아이콘을 한 번에 검사하면 axe가 테스트 시간 제한을 넘길 수 있어 묶음마다 스토리로 나눈다.
// Storybook이 tags를 정적으로 읽으므로 스토리를 함수로 만들지 않는다.
const SEARCH_PART_COUNT = 4;

/** MDX에 직접 넣으므로 사이드바·문서에서는 숨기고 렌더·a11y 검사에만 쓴다. */
export const SearchPart1: Story = {
  name: "검색 1",
  tags: ["!dev", "!autodocs"],
  render: () => <IconSearch part={{ index: 0, count: SEARCH_PART_COUNT }} />,
};

/** MDX에 직접 넣으므로 사이드바·문서에서는 숨기고 렌더·a11y 검사에만 쓴다. */
export const SearchPart2: Story = {
  name: "검색 2",
  tags: ["!dev", "!autodocs"],
  render: () => <IconSearch part={{ index: 1, count: SEARCH_PART_COUNT }} />,
};

/** MDX에 직접 넣으므로 사이드바·문서에서는 숨기고 렌더·a11y 검사에만 쓴다. */
export const SearchPart3: Story = {
  name: "검색 3",
  tags: ["!dev", "!autodocs"],
  render: () => <IconSearch part={{ index: 2, count: SEARCH_PART_COUNT }} />,
};

/** MDX에 직접 넣으므로 사이드바·문서에서는 숨기고 렌더·a11y 검사에만 쓴다. */
export const SearchPart4: Story = {
  name: "검색 4",
  tags: ["!dev", "!autodocs"],
  render: () => <IconSearch part={{ index: 3, count: SEARCH_PART_COUNT }} />,
};
