import type { Decorator } from "@storybook/react-vite";
import { Field, type FieldProps } from "@tide-design/components";

/** 스토리를 폭 class와 Field로 감싸는 decorator. decorator는 예시 코드에 나오지 않는다. */
export function inField(
  className: string,
  field: Pick<FieldProps, "label" | "description">,
): Decorator {
  return (Story) => (
    <div className={className}>
      <Field {...field}>
        <Story />
      </Field>
    </div>
  );
}
