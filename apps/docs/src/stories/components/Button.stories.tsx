import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@tide-design/components";
import { colorFamilyCss, defineColorFamily } from "@tide-design/foundation/color-family";
import { ArrowRightIcon, PlusIcon, TrashIcon } from "@tide-design/icons";
import { useState, type ReactElement } from "react";

const variants = ["solid", "subtle", "outline", "ghost"] as const;
const colors = ["neutral", "primary", "success", "warning", "danger", "info"] as const;
const sizes = ["xs", "sm", "md", "lg"] as const;

const union = (values: readonly string[]): string =>
  values.map((value) => `"${value}"`).join(" | ");

// 예시 앱 Role(brand)을 Role 타입에 더한다. 앱도 같은 augmentation을 쓴다(ADR 0016).
declare module "@tide-design/components" {
  interface RoleRegistry {
    brand: true;
  }
}

const meta = {
  title: "Component/Button",
  component: Button,
  // react-docgen이 `Extract<...>` 별칭을 풀지 못한다. 선택지와 타입을 직접 적는다.
  argTypes: {
    children: { control: "text", table: { type: { summary: "ReactNode" } } },
    variant: {
      control: "inline-radio",
      options: variants,
      table: { type: { summary: union(variants) }, defaultValue: { summary: '"solid"' } },
    },
    color: {
      control: "select",
      options: colors,
      table: {
        type: { summary: "Role", detail: `${union(colors)} | 앱이 더한 Role` },
        defaultValue: { summary: '"primary"' },
      },
    },
    size: {
      control: "inline-radio",
      options: sizes,
      table: { type: { summary: union(sizes) }, defaultValue: { summary: '"md"' } },
    },
    startIcon: { control: false, table: { type: { summary: "ReactNode" } } },
    endIcon: { control: false, table: { type: { summary: "ReactNode" } } },
    render: { control: false, table: { type: { summary: "ReactElement" } } },
    loading: { table: { defaultValue: { summary: "false" } } },
    loadingLabel: { table: { defaultValue: { summary: '"로딩 중"' } } },
    noPressScale: { table: { defaultValue: { summary: "false" } } },
    disabled: { control: "boolean", table: { defaultValue: { summary: "false" } } },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

// 감싸는 요소는 예시 코드에 나오지 않게 decorator에 둔다. 상태가 없는 비교 예시는 렌더된 JSX를 보인다(source.type "dynamic").

const row: Decorator = (Story) => (
  <div className="flex flex-wrap items-center gap-3">
    <Story />
  </div>
);

const actions: Decorator = (Story) => (
  <div className="flex items-center gap-2">
    <Story />
  </div>
);

const comparison = { controls: { disable: true }, docs: { source: { type: "dynamic" } } } as const;

/** 기본: solid·primary·md */
export const Basic: Story = {
  name: "기본",
  args: { children: "저장" },
};

/** 채움 방식 4개 */
export const Variants: Story = {
  name: "채움 방식",
  parameters: comparison,
  decorators: [row],
  render: () => (
    <>
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </>
  ),
};

/** Role 6개 × 채움 방식 4개 */
export const Colors: Story = {
  name: "Role",
  parameters: comparison,
  decorators: [
    (Story) => (
      <div className="flex flex-col gap-3">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      {colors.map((color) => (
        <div key={color} className="flex flex-wrap items-center gap-3">
          {variants.map((variant) => (
            <Button key={variant} variant={variant} color={color}>
              {color}
            </Button>
          ))}
        </div>
      ))}
    </>
  ),
};

// 예시 앱 Role의 색. 앱에서는 `tide-color build brand.ts`로 만든 CSS를 Tide CSS 다음에 불러온다.
const brand = defineColorFamily({
  name: "brand",
  scale: {
    50: "#fcf0f5",
    100: "#fee5f0",
    200: "#ebcbd9",
    300: "#e1adc4",
    400: "#dc7dac",
    500: "#c75b93",
    600: "#a85c81",
    700: "#90406a",
    800: "#793157",
    900: "#68274a",
    950: "#5c1d3f",
  },
});
const brandCss = colorFamilyCss([brand]);

/** 앱 Role. `RoleRegistry`에 `brand`를 더하면 `color="brand"`로 씁니다. */
export const Brand: Story = {
  name: "앱 브랜드 색",
  parameters: comparison,
  decorators: [
    (Story) => (
      <div className="flex flex-wrap items-center gap-3">
        {/* 문서에서만 예시 CSS를 페이지에 넣는다. */}
        <style>{brandCss}</style>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      {variants.map((variant) => (
        <Button key={variant} variant={variant} color="brand">
          {variant}
        </Button>
      ))}
    </>
  ),
};

/** size 4개. 높이 24/32/40/48px */
export const Sizes: Story = {
  name: "size",
  parameters: comparison,
  decorators: [row],
  render: () => (
    <>
      {sizes.map((size) => (
        <Button key={size} size={size} startIcon={<PlusIcon />}>
          {size}
        </Button>
      ))}
    </>
  ),
};

/** 텍스트 앞뒤 아이콘. 크기는 size가 정한다. */
export const WithIcons: Story = {
  name: "아이콘",
  parameters: comparison,
  decorators: [row],
  render: () => (
    <>
      <Button startIcon={<PlusIcon />}>추가</Button>
      <Button variant="outline" endIcon={<ArrowRightIcon />}>
        다음
      </Button>
    </>
  ),
};

/** 다른 라이브러리의 아이콘도 아이콘 자리에 넣는다. */
export const OtherIcon: Story = {
  name: "다른 아이콘",
  args: {
    variant: "subtle",
    startIcon: (
      <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor">
        <path d="M12 2l3 7h7l-5.5 4.5 2 7.5-6.5-4.5-6.5 4.5 2-7.5L2 9h7z" />
      </svg>
    ),
    children: "즐겨찾기",
  },
};

// 자동 코드로 사용법이 드러나지 않아 따로 적는다. 아래 render와 props·값을 맞춘다.
const loadingCode = `import { Button } from "@tide-design/components";
import { PlusIcon } from "@tide-design/icons";
import { useState } from "react";

export function Example() {
  const [loading, setLoading] = useState(false);

  return (
    <>
      <Button loading>저장</Button>
      <Button variant="outline" loading startIcon={<PlusIcon />}>
        추가
      </Button>
      <Button
        loading={loading}
        loadingLabel="저장하는 중"
        onClick={() => {
          setLoading(true);
          setTimeout(() => setLoading(false), 2000);
        }}
      >
        저장
      </Button>
    </>
  );
}`;

/** 로딩 중에는 앞 아이콘 자리에 Spinner가 보이고 클릭이 막힌다. */
export const Loading: Story = {
  name: "로딩",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: loadingCode, language: "tsx" } },
  },
  decorators: [row],
  render: function Loading(): ReactElement {
    const [loading, setLoading] = useState(false);

    return (
      <>
        <Button loading>저장</Button>
        <Button variant="outline" loading startIcon={<PlusIcon />}>
          추가
        </Button>
        <Button
          loading={loading}
          loadingLabel="저장하는 중"
          onClick={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 2000);
          }}
        >
          저장
        </Button>
      </>
    );
  },
};

/** 비활성 */
export const Disabled: Story = {
  name: "비활성",
  parameters: comparison,
  decorators: [row],
  render: () => (
    <>
      {variants.map((variant) => (
        <Button key={variant} variant={variant} disabled>
          {variant}
        </Button>
      ))}
    </>
  ),
};

/** 링크로 렌더한다. Next.js에서는 `render={<Link href="/settings" />}`로 씁니다. */
export const AsLink: Story = {
  name: "링크로 렌더",
  parameters: comparison,
  decorators: [row],
  render: () => (
    <>
      <Button variant="outline" render={<a href="#settings" />}>
        설정으로 이동
      </Button>
      <Button variant="outline" render={<a href="#settings" />} disabled>
        비활성 링크
      </Button>
    </>
  ),
};

/** 누를 때 줄어드는 반응을 끈다. */
export const NoPressScale: Story = {
  name: "누름 축소 끄기",
  args: { noPressScale: true, children: "줄어들지 않음" },
};

/** Do: 한 영역의 주요 동작 하나만 solid로 둔다. */
export const DoOnePrimary: Story = {
  name: "Do: 주요 동작 하나만 solid",
  parameters: comparison,
  decorators: [actions],
  render: () => (
    <>
      <Button variant="ghost" color="neutral">
        취소
      </Button>
      <Button>저장</Button>
    </>
  ),
};

/** Don't: solid를 나란히 여러 개 둔다. 무엇이 주요 동작인지 알 수 없다. */
export const DontManySolid: Story = {
  name: "Don't: solid를 여러 개 둔다",
  parameters: comparison,
  decorators: [actions],
  render: () => (
    <>
      <Button color="neutral">취소</Button>
      <Button color="danger" startIcon={<TrashIcon />}>
        삭제
      </Button>
      <Button>저장</Button>
    </>
  ),
};

/** Do: 위험한 동작은 danger로 두고 무엇을 하는지 적는다. */
export const DoDangerLabel: Story = {
  name: "Do: 위험한 동작은 무엇을 하는지 적는다",
  args: { color: "danger", startIcon: <TrashIcon />, children: "프로젝트 삭제" },
};

/** Don't: 아이콘만 넣는다. 이름이 없는 버튼이 된다. 아이콘만 쓰려면 IconButton을 쓴다. */
export const DontIconOnly: Story = {
  name: "Don't: 아이콘만 넣는다",
  // 의도적으로 이름이 없는 버튼이라 a11y 검사를 끈다.
  parameters: { a11y: { test: "off" } },
  args: { startIcon: <TrashIcon /> },
};
