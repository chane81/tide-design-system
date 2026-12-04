import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Field,
  formatNumber,
  NumberFormatInput,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@tide-design/components";
import { useState, type ReactElement } from "react";

import { inField } from "../../libs/inField";

const sizes = ["sm", "md", "lg"] as const;

const meta = {
  title: "Component/NumberFormatInput",
  component: NumberFormatInput,
  // react-docgen이 유니온·`Extract<...>` 별칭을 풀지 못한다. 선택지와 타입을 직접 적는다.
  argTypes: {
    size: {
      control: "inline-radio",
      options: sizes,
      table: { type: { summary: '"sm" | "md" | "lg"' }, defaultValue: { summary: '"md"' } },
    },
    groupStyle: {
      control: { type: "number", min: 0, step: 1 },
      table: { type: { summary: "number" }, defaultValue: { summary: "묶지 않음" } },
    },
    mask: { control: "text", table: { type: { summary: "string | readonly string[]" } } },
    value: { control: false, table: { type: { summary: "number | string | null" } } },
    defaultValue: { control: "text", table: { type: { summary: "number | string | null" } } },
    prefix: { control: "text" },
    suffix: { control: "text" },
    decimalPlaces: { control: "number" },
    fixedDecimalPlaces: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    allowNegative: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    min: { control: "number" },
    max: { control: "number" },
    groupSeparator: { control: "text", table: { defaultValue: { summary: '","' } } },
    decimalSeparator: { control: "text", table: { defaultValue: { summary: '"."' } } },
    locale: { control: "text" },
    invalid: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    disabled: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    readOnly: { control: "boolean", table: { defaultValue: { summary: "false" } } },
  },
} satisfies Meta<typeof NumberFormatInput>;

export default meta;

type Story = StoryObj<typeof meta>;

// 감싸는 요소는 예시 코드에 나오지 않게 decorator에 둔다. 상태가 없는 비교 예시는 렌더된 JSX를 보인다(source.type "dynamic").
// args를 쓰지 않는 story는 Controls를 바꿔도 그대로라 패널을 숨긴다.
const inAmountField = inField("max-w-sm", { label: "금액" });

/** 금액: groupStyle 3이면 칠 때 바로 천 단위 구분자가 들어간다. */
export const Basic: Story = {
  name: "기본",
  args: { groupStyle: 3, suffix: "원", decimalPlaces: 0 },
  decorators: [inAmountField],
};

// 이름이 Code로 끝나는 상수는 자동 코드로 사용법이 드러나지 않아 따로 적은 예시 코드다. 아래 render와 props·값을 맞춘다.
const valuesCode = `import { Field, NumberFormatInput } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [amount, setAmount] = useState<number | null>(1234000);
  const [shown, setShown] = useState("1,234,000원");
  const [digits, setDigits] = useState("1234000");

  return (
    <>
      <Field label="금액">
        <NumberFormatInput
          groupStyle={3}
          suffix="원"
          decimalPlaces={0}
          value={amount}
          onValueChange={({ value, formattedValue, digits: nextDigits }) => {
            setAmount(value);
            setShown(formattedValue);
            setDigits(nextDigits);
          }}
        />
      </Field>
      <p>value: {String(amount)}</p>
      <p>formattedValue: {shown}</p>
      <p>digits: {digits}</p>
    </>
  );
}`;

/** 값 세 가지: 숫자, 화면 글자, digits */
export const Values: Story = {
  name: "값 받기",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: valuesCode, language: "tsx" } },
  },
  render: function Values(): ReactElement {
    const [amount, setAmount] = useState<number | null>(1234000);
    const [shown, setShown] = useState("1,234,000원");
    const [digits, setDigits] = useState("1234000");

    return (
      <div className="flex max-w-sm flex-col gap-2">
        <Field label="금액">
          <NumberFormatInput
            groupStyle={3}
            suffix="원"
            decimalPlaces={0}
            value={amount}
            onValueChange={({ value, formattedValue, digits: nextDigits }) => {
              setAmount(value);
              setShown(formattedValue);
              setDigits(nextDigits);
            }}
          />
        </Field>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-body-sm">
          <dt>value</dt>
          <dd>{String(amount)}</dd>
          <dt>formattedValue</dt>
          <dd>{shown}</dd>
          <dt>digits</dt>
          <dd>{digits}</dd>
        </dl>
      </div>
    );
  },
};

/** prefix·suffix·소수 자릿수·음수 */
export const NumericOptions: Story = {
  name: "숫자 모드 옵션",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="flex max-w-sm flex-col gap-4">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <Field label="가격" description="prefix">
        <NumberFormatInput groupStyle={3} prefix="₩" decimalPlaces={0} defaultValue={15000} />
      </Field>
      <Field label="이자율" description="소수 둘째 자리까지, 치는 중에 자리를 채운다">
        <NumberFormatInput suffix="%" decimalPlaces={2} fixedDecimalPlaces defaultValue={3.5} />
      </Field>
      <Field label="손익" description="음수를 받는다">
        <NumberFormatInput
          groupStyle={3}
          allowNegative
          suffix="원"
          decimalPlaces={0}
          defaultValue={-32000}
        />
      </Field>
    </>
  ),
};

/** 값 범위: max를 넘는 양수는 치는 중에, min보다 작은 양수는 칸을 벗어날 때 맞춘다. */
export const Range: Story = {
  name: "값 범위",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="flex max-w-sm flex-col gap-4">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <Field label="할인율" description="0~100까지 받는다">
        <NumberFormatInput suffix="%" decimalPlaces={0} min={0} max={100} />
      </Field>
      <Field label="주문 수량" description="10개부터 999개까지 받는다">
        <NumberFormatInput suffix="개" decimalPlaces={0} min={10} max={999} defaultValue={10} />
      </Field>
    </>
  ),
};

/** 자릿수 묶음: 주지 않으면 묶지 않는다. */
export const GroupStyle: Story = {
  name: "자릿수 묶기",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="flex max-w-sm flex-col gap-4">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <Field label="묶지 않음" description="groupStyle 없음(기본)">
        <NumberFormatInput defaultValue={1234567} />
      </Field>
      <Field label="세 자리" description="groupStyle: 3">
        <NumberFormatInput groupStyle={3} defaultValue={1234567} />
      </Field>
      <Field label="두 자리" description="groupStyle: 2">
        <NumberFormatInput groupStyle={2} defaultValue={1234567} />
      </Field>
    </>
  ),
};

/** 만 단위 묶음 */
export const Wan: Story = {
  name: "만 단위",
  args: { groupStyle: 4, defaultValue: 123456789, suffix: "원", decimalPlaces: 0 },
  argTypes: { defaultValue: { control: "number" } },
  decorators: [inAmountField],
};

/** locale 구분자. 묶으려면 groupStyle도 준다. 직접 준 구분자가 이긴다. */
export const Locale: Story = {
  name: "locale",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="flex max-w-sm flex-col gap-4">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <Field label="Betrag" description="locale: de-DE">
        <NumberFormatInput groupStyle={3} locale="de-DE" suffix=" €" defaultValue={1234567.5} />
      </Field>
      <Field label="Montant" description="locale: fr-FR">
        <NumberFormatInput groupStyle={3} locale="fr-FR" defaultValue={1234567.5} />
      </Field>
      <Field label="수량" description="groupSeparator: 공백 한 칸">
        <NumberFormatInput
          groupStyle={3}
          groupSeparator=" "
          decimalPlaces={0}
          defaultValue={1234567}
        />
      </Field>
    </>
  ),
};

/** 010 휴대폰 번호. 앞자리 0은 문자열 value로 지킨다. */
export const Phone: Story = {
  name: "휴대폰",
  args: { mask: "###-####-####", defaultValue: "01012345678", autoComplete: "tel-national" },
  decorators: [
    inField("max-w-sm", { label: "휴대폰 번호", description: "010으로 시작하는 11자리" }),
  ],
};

/** 지역번호도 받는 전화번호. 10자리까지는 첫 번째 틀, 11자리째부터 두 번째 틀이다. */
export const AreaCodePhone: Story = {
  name: "지역번호도 받는 전화번호",
  args: {
    mask: ["###-###-####", "###-####-####"],
    defaultValue: "0311234567",
    autoComplete: "tel-national",
  },
  argTypes: { mask: { control: "object" } },
  decorators: [
    inField("max-w-sm", {
      label: "전화번호",
      description: "세 자리 지역번호나 010으로 시작하는 번호",
    }),
  ],
};

const leadingZeroCode = `import { Field, NumberFormatInput } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [phone, setPhone] = useState("01012345678");

  return (
    <>
      <Field label="휴대폰 번호">
        <NumberFormatInput
          mask="###-####-####"
          autoComplete="tel-national"
          value={phone}
          onValueChange={({ digits }) => setPhone(digits)}
        />
      </Field>
      <p>digits: {phone}</p>
    </>
  );
}`;

/** 제어 값: 받은 digits를 문자열 그대로 value에 넘기면 앞자리 0이 남는다. */
export const LeadingZero: Story = {
  name: "앞자리 0을 지키는 digits",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: leadingZeroCode, language: "tsx" } },
  },
  render: function LeadingZero(): ReactElement {
    const [phone, setPhone] = useState("01012345678");

    return (
      <div className="flex max-w-sm flex-col gap-2">
        <Field label="휴대폰 번호" description="문자열 digits를 value에 넘겨 앞자리 0이 남는다">
          <NumberFormatInput
            mask="###-####-####"
            autoComplete="tel-national"
            value={phone}
            onValueChange={({ digits }) => setPhone(digits)}
          />
        </Field>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-body-sm">
          <dt>digits</dt>
          <dd>{phone}</dd>
        </dl>
      </div>
    );
  },
};

const cardNumberCode = `import { Field, NumberFormatInput } from "@tide-design/components";
import { useState } from "react";

export function Example() {
  const [change, setChange] = useState<[number | null, string]>([null, ""]);

  return (
    <>
      <Field label="카드 번호">
        <NumberFormatInput
          mask="#### #### #### ####"
          autoComplete="cc-number"
          onValueChange={({ value, digits }) => setChange([value, digits])}
        />
      </Field>
      <p>value: {String(change[0])}</p>
      <p>digits: {change[1]}</p>
    </>
  );
}`;

/** 카드번호: 16자리는 숫자 value가 정확하지 않아 digits를 쓴다. */
export const CardNumber: Story = {
  name: "카드번호와 digits",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: cardNumberCode, language: "tsx" } },
  },
  render: function CardNumber(): ReactElement {
    const [change, setChange] = useState<[number | null, string]>([null, ""]);

    return (
      <div className="flex max-w-sm flex-col gap-2">
        <Field label="카드 번호">
          <NumberFormatInput
            mask="#### #### #### ####"
            autoComplete="cc-number"
            onValueChange={({ value, digits }) => setChange([value, digits])}
          />
        </Field>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-body-sm">
          <dt>value</dt>
          <dd>{String(change[0])}</dd>
          <dt>digits</dt>
          <dd>{change[1]}</dd>
        </dl>
      </div>
    );
  },
};

const displayOnlyCode = `import { formatNumber } from "@tide-design/components";

export function Example() {
  return (
    <ul>
      <li>{formatNumber(1234000, { groupStyle: 3, suffix: "원" })}</li>
      <li>{formatNumber("01012345678", { mask: "###-####-####" })}</li>
      <li>{formatNumber(123456789, { groupStyle: 4, suffix: "원" })}</li>
      <li>{formatNumber("0311234567", { mask: "###-###-####" })}</li>
    </ul>
  );
}`;

/** 표시 전용: formatNumber는 같은 옵션으로 같은 글자를 만든다. */
export const DisplayOnly: Story = {
  name: "표시 전용(formatNumber)",
  parameters: {
    controls: { disable: true },
    docs: { source: { code: displayOnlyCode, language: "tsx" } },
  },
  render: () => (
    <Table aria-label="주문">
      <TableHead>
        <TableRow>
          <TableHeaderCell>항목</TableHeaderCell>
          <TableHeaderCell>금액</TableHeaderCell>
          <TableHeaderCell>연락처</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableHeaderCell scope="row">기본</TableHeaderCell>
          <TableCell>{formatNumber(1234000, { groupStyle: 3, suffix: "원" })}</TableCell>
          <TableCell>{formatNumber("01012345678", { mask: "###-####-####" })}</TableCell>
        </TableRow>
        <TableRow>
          <TableHeaderCell scope="row">만 단위</TableHeaderCell>
          <TableCell>{formatNumber(123456789, { groupStyle: 4, suffix: "원" })}</TableCell>
          <TableCell>{formatNumber("0311234567", { mask: "###-###-####" })}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

/** size 3개. 같은 size의 Input과 높이가 같다. */
export const Sizes: Story = {
  name: "size",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="flex max-w-sm flex-col gap-3">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <NumberFormatInput size="sm" groupStyle={3} aria-label="sm 금액" defaultValue={1000} />
      <NumberFormatInput size="md" groupStyle={3} aria-label="md 금액" defaultValue={1000} />
      <NumberFormatInput size="lg" groupStyle={3} aria-label="lg 금액" defaultValue={1000} />
    </>
  ),
};

/** 오류: Field의 error와 invalid로 메시지와 오류 상태를 함께 보인다. */
export const Invalid: Story = {
  name: "오류",
  parameters: { controls: { disable: true }, docs: { source: { type: "dynamic" } } },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <Field label="송금 금액" error="1,000원 이상 입력하세요." invalid>
      <NumberFormatInput groupStyle={3} suffix="원" decimalPlaces={0} defaultValue={500} />
    </Field>
  ),
};

/** 비활성 */
export const Disabled: Story = {
  name: "비활성",
  args: { disabled: true, groupStyle: 3, suffix: "원", decimalPlaces: 0, defaultValue: 1234000 },
  argTypes: { defaultValue: { control: "number" } },
  decorators: [inAmountField],
};

/** 읽기 전용: 포커스와 복사는 되고 값은 바꿀 수 없다. */
export const ReadOnly: Story = {
  name: "읽기 전용",
  args: { readOnly: true, groupStyle: 3, suffix: "원", decimalPlaces: 0, defaultValue: 1234000 },
  argTypes: { defaultValue: { control: "number" } },
  decorators: [inAmountField],
};

/** Do: 전화번호는 문자열 value와 digits로 다룬다. */
export const DoDigits: Story = {
  name: "Do: 전화번호는 digits로 다룬다",
  args: { mask: "###-####-####", defaultValue: "01098765432" },
  decorators: [inField("max-w-sm", { label: "휴대폰 번호" })],
};

/** Don't: 전화번호를 숫자 value로 넘긴다. 앞자리 0이 사라진다. */
export const DontNumberPhone: Story = {
  name: "Don't: 전화번호를 숫자로 넘긴다",
  args: { mask: "###-####-####", defaultValue: 1098765432 },
  argTypes: { defaultValue: { control: "number" } },
  decorators: [
    inField("max-w-sm", {
      label: "휴대폰 번호",
      description: "01098765432를 숫자로 넘겨 0이 빠졌다",
    }),
  ],
};
