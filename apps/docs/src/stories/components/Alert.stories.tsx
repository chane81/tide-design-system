import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { Alert, Button, Link } from "@tide-design/components";
import { useState, type ReactElement } from "react";

const roles = ["neutral", "primary", "success", "warning", "danger", "info"] as const;

const meta = {
  title: "Component/Alert",
  component: Alert,
  // react-docgen이 `Role`(interface 키) 별칭을 풀지 못한다. 선택지와 타입을 직접 적는다.
  argTypes: {
    title: { control: "text", table: { type: { summary: "ReactNode" } } },
    children: { control: "text", table: { type: { summary: "ReactNode" } } },
    color: {
      control: "select",
      options: roles,
      table: { type: { summary: "Role" }, defaultValue: { summary: '"info"' } },
    },
    role: {
      control: "inline-radio",
      options: [undefined, "status", "alert"],
      table: { type: { summary: '"alert" | "status"' }, defaultValue: { summary: "없음" } },
    },
    onClose: { control: false, table: { type: { summary: "() => void" } } },
    closeLabel: { control: "text", table: { defaultValue: { summary: '"닫기"' } } },
  },
} satisfies Meta<typeof Alert>;

export default meta;

type Story = StoryObj<typeof meta>;

// 감싸는 요소는 예시 코드에 나오지 않게 decorator에 둔다. 상태가 없는 비교 예시는 렌더된 JSX를 보인다(source.type "dynamic").
function wrapIn(className: string): Decorator {
  return (Story) => (
    <div className={className}>
      <Story />
    </div>
  );
}

/** 기본: info, 정적 표시(역할 없음) */
export const Basic: Story = {
  name: "기본",
  args: {
    title: "점검 예정",
    children: "11월 15일 새벽 2시부터 30분 동안 결제를 쓸 수 없습니다.",
  },
  decorators: [wrapIn("max-w-lg")],
};

/** 상태 4개. 아이콘 모양이 서로 다르다. */
export const States: Story = {
  name: "상태",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [wrapIn("flex max-w-lg flex-col gap-3")],
  render: () => (
    <>
      <Alert color="info" title="안내">
        새 결제 수단은 다음 달부터 쓸 수 있습니다.
      </Alert>
      <Alert color="success" title="저장했습니다">
        변경 사항이 모든 기기에 반영되었습니다.
      </Alert>
      <Alert color="warning" title="저장 공간이 부족합니다">
        120GB 중 110GB를 쓰고 있습니다.
      </Alert>
      <Alert color="danger" title="결제하지 못했습니다">
        카드 유효 기간이 지났습니다. 결제 수단을 바꿔 주세요.
      </Alert>
    </>
  ),
};

/** 상태가 아닌 일반 알림. info와 같은 아이콘이다. */
export const OtherRoles: Story = {
  name: "일반 알림(neutral·primary)",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [wrapIn("flex max-w-lg flex-col gap-3")],
  render: () => (
    <>
      <Alert color="neutral" title="읽기 전용">
        이 문서는 보관된 상태라 고칠 수 없습니다.
      </Alert>
      <Alert color="primary" title="새 기능">
        대시보드에서 팀 사용량을 볼 수 있습니다.
      </Alert>
    </>
  ),
};

/** 제목만, 본문만 */
export const TitleOrBody: Story = {
  name: "제목만·본문만",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [wrapIn("flex max-w-lg flex-col gap-3")],
  render: () => (
    <>
      <Alert color="success" title="초대 메일을 보냈습니다" />
      <Alert color="info">초대받은 사람은 7일 안에 수락해야 합니다.</Alert>
    </>
  ),
};

/** 본문에 목록과 같은 Role의 Link를 넣는다. */
export const RichContent: Story = {
  name: "목록과 링크",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [wrapIn("max-w-lg")],
  render: () => (
    <Alert color="danger" title="입력을 확인해 주세요">
      <ul className="list-disc ps-5">
        <li>이메일 형식이 아닙니다.</li>
        <li>비밀번호는 8자 이상입니다.</li>
      </ul>
      <p className="mt-1">
        도움이 필요하면{" "}
        <Link href="#help" color="danger">
          고객 센터
        </Link>
        에 문의하세요.
      </p>
    </Alert>
  ),
};

// 자동 코드로 사용법이 드러나지 않아 따로 적는다. 아래 render와 props·값을 맞춘다.
const dismissibleCode = `import { Alert, Button } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [open, setOpen] = useState(true);

  return open ? (
    <Alert
      color="primary"
      title="새 기능"
      onClose={() => setOpen(false)}
      closeLabel="새 기능 알림 닫기"
    >
      대시보드에서 팀 사용량을 볼 수 있습니다.
    </Alert>
  ) : (
    <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
      다시 보이기
    </Button>
  );
}`;

/** 닫기: onClose를 주면 닫기 버튼이 생긴다. 빼는 일은 앱이 한다. */
export const Dismissible: Story = {
  name: "닫기",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: dismissibleCode, language: "tsx" } },
  },
  decorators: [wrapIn("max-w-lg")],
  render: function Dismissible(): ReactElement {
    const [open, setOpen] = useState(true);

    return open ? (
      <Alert
        color="primary"
        title="새 기능"
        onClose={() => setOpen(false)}
        closeLabel="새 기능 알림 닫기"
      >
        대시보드에서 팀 사용량을 볼 수 있습니다.
      </Alert>
    ) : (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        다시 보이기
      </Button>
    );
  },
};

// 자동 코드로 사용법이 드러나지 않아 따로 적는다. 아래 render와 props·값을 맞춘다.
const liveRegionCode = `import { Alert, Button } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [result, setResult] = useState<"idle" | "saved" | "failed">("idle");

  return (
    <>
      <Button size="sm" onClick={() => setResult("saved")}>
        저장 성공 흉내
      </Button>
      <Button size="sm" variant="outline" color="danger" onClick={() => setResult("failed")}>
        저장 실패 흉내
      </Button>
      {result === "saved" && <Alert color="success" role="status" title="저장했습니다" />}
      {result === "failed" && (
        <Alert color="danger" role="alert" title="저장하지 못했습니다">
          네트워크 연결을 확인하고 다시 시도해 주세요.
        </Alert>
      )}
    </>
  );
}`;

/** 사용자 동작 뒤에 새로 나타나는 Alert는 role로 알린다. */
export const LiveRegion: Story = {
  name: "동작 뒤에 알리기(role)",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: liveRegionCode, language: "tsx" } },
  },
  decorators: [wrapIn("flex max-w-lg flex-col gap-3")],
  render: function LiveRegion(): ReactElement {
    const [result, setResult] = useState<"idle" | "saved" | "failed">("idle");

    return (
      <>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setResult("saved")}>
            저장 성공 흉내
          </Button>
          <Button size="sm" variant="outline" color="danger" onClick={() => setResult("failed")}>
            저장 실패 흉내
          </Button>
        </div>
        {result === "saved" && <Alert color="success" role="status" title="저장했습니다" />}
        {result === "failed" && (
          <Alert color="danger" role="alert" title="저장하지 못했습니다">
            네트워크 연결을 확인하고 다시 시도해 주세요.
          </Alert>
        )}
      </>
    );
  },
};

/** Do: 상태를 제목 텍스트로 말한다. */
export const DoStateInText: Story = {
  name: "Do: 상태를 텍스트로",
  args: {
    color: "danger",
    title: "결제하지 못했습니다",
    children: "카드 유효 기간이 지났습니다.",
  },
  decorators: [wrapIn("max-w-lg")],
};

/** Do: 본문 링크는 Alert와 같은 Role로 칠한다. */
export const DoLinkSameRole: Story = {
  name: "Do: 링크는 같은 Role로",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [wrapIn("max-w-lg")],
  render: () => (
    <Alert color="warning" title="저장 공간이 부족합니다">
      <Link href="#plan" color="warning">
        요금제 바꾸기
      </Link>
    </Alert>
  ),
};

/** Don't: 처음부터 있는 Alert에 role="alert"를 붙인다. */
export const DontStaticAlertRole: Story = {
  name: "Don't: 처음부터 있는 Alert에 role",
  args: {
    color: "info",
    role: "alert",
    title: "점검 예정",
    children: "11월 15일 새벽 2시에 점검합니다.",
  },
  decorators: [wrapIn("max-w-lg")],
};

/** Don't: 무엇이 잘못됐는지 말하지 않고 색·아이콘에 맡긴다. */
export const DontColorOnly: Story = {
  name: "Don't: 색과 아이콘에 맡기기",
  args: {
    color: "danger",
    children: "다시 시도해 주세요.",
  },
  decorators: [wrapIn("max-w-lg")],
};
