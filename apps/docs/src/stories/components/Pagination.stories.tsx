import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@tide-design/components";
import { useState, type ReactElement } from "react";

const meta = {
  title: "Component/Pagination",
  component: Pagination,
  subcomponents: {
    PaginationItem,
    PaginationLink,
    PaginationPrevious,
    PaginationNext,
    PaginationEllipsis,
  },
  argTypes: {
    children: { control: false, table: { type: { summary: "ReactNode" } } },
  },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

// 하위 Component의 조합이 사용법이라 상태가 없는 예시는 렌더된 JSX를 보인다(source.type "dynamic").
// 어떤 번호를 보일지는 앱이 정하므로 예시에는 계산 결과를 그대로 적는다.

/** 기본: 20쪽 중 7쪽. 번호는 링크이고 현재 페이지는 채움으로 보인다. */
export const Basic: Story = {
  name: "기본",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <Pagination>
      <PaginationItem>
        <PaginationPrevious render={<a href="#page=6" />} />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=1">1</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationEllipsis />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=6">6</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=7" current>
          7
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=8">8</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationEllipsis />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=20">20</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext render={<a href="#page=8" />} />
      </PaginationItem>
    </Pagination>
  ),
};

/** 첫 페이지: 이전이 disabled다. 쪽 수가 적으면 생략 없이 모두 보인다. */
export const FirstPage: Story = {
  name: "첫 페이지",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <Pagination>
      <PaginationItem>
        {/* 링크로 렌더해도 aria-disabled와 이동 차단이 붙는다. */}
        <PaginationPrevious render={<a href="#page=0" />} disabled />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=1" current>
          1
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=2">2</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=3">3</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext render={<a href="#page=2" />} />
      </PaginationItem>
    </Pagination>
  ),
};

// 자동 코드로 사용법이 드러나지 않아 따로 적는다. 아래 render와 props·값을 맞춘다.
const withStateCode = `import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const total = 5;
  const [current, setCurrent] = useState(2);

  return (
    <Pagination aria-label="댓글 페이지">
      <PaginationItem>
        <PaginationPrevious
          disabled={current === 1}
          onClick={() => setCurrent((value) => value - 1)}
        />
      </PaginationItem>
      {Array.from({ length: total }, (_, index) => index + 1).map((value) => (
        <PaginationItem key={value}>
          <PaginationLink
            render={<button type="button" onClick={() => setCurrent(value)} />}
            current={value === current}
          >
            {value}
          </PaginationLink>
        </PaginationItem>
      ))}
      <PaginationItem>
        <PaginationNext
          disabled={current === total}
          onClick={() => setCurrent((value) => value + 1)}
        />
      </PaginationItem>
    </Pagination>
  );
}`;

/** 상태로 바꾸기: 링크 대신 button으로 렌더하고 onClick으로 페이지를 바꾼다. */
export const WithState: Story = {
  name: "상태로 페이지 바꾸기",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: withStateCode, language: "tsx" } },
  },
  render: function WithState(): ReactElement {
    const total = 5;
    const [current, setCurrent] = useState(2);

    return (
      <Pagination aria-label="댓글 페이지">
        <PaginationItem>
          <PaginationPrevious
            disabled={current === 1}
            onClick={() => setCurrent((value) => value - 1)}
          />
        </PaginationItem>
        {Array.from({ length: total }, (_, index) => index + 1).map((value) => (
          <PaginationItem key={value}>
            <PaginationLink
              render={<button type="button" onClick={() => setCurrent(value)} />}
              current={value === current}
            >
              {value}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            disabled={current === total}
            onClick={() => setCurrent((value) => value + 1)}
          />
        </PaginationItem>
      </Pagination>
    );
  },
};

/** Do: 처음과 끝에서는 이전/다음을 지우지 않고 disabled로 둔다. 자리가 그대로라 번호가 움직이지 않는다. */
export const DoDisableEdges: Story = {
  name: "Do: 끝에서는 disabled로 둔다",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <Pagination>
      <PaginationItem>
        <PaginationPrevious render={<a href="#page=4" />} />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=1">1</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationEllipsis />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=4">4</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#page=5" current>
          5
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext render={<a href="#page=6" />} disabled />
      </PaginationItem>
    </Pagination>
  ),
};

/** Don't: 현재 페이지(current)를 표시하지 않는다. 화면에서도 스크린리더에서도 지금 어느 쪽인지 알 수 없다. */
export const DontNoCurrent: Story = {
  name: "Don't: 현재 페이지를 표시하지 않는다",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  render: () => (
    <Pagination>
      <PaginationItem>
        <PaginationPrevious />
      </PaginationItem>
      {[1, 2, 3].map((value) => (
        <PaginationItem key={value}>
          <PaginationLink href={`#page=${value}`}>{value}</PaginationLink>
        </PaginationItem>
      ))}
      <PaginationItem>
        <PaginationNext />
      </PaginationItem>
    </Pagination>
  ),
};
