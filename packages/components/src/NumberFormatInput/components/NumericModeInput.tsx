"use client";
import type { ReactElement } from "react";
import { NumberFormatBase, useNumericFormat } from "react-number-format";

import type { InputProps } from "../../Input/Input";
import { toLibraryNumericOptions } from "../libs/numericFormat";
import type { ModeInputProps, NumericFormatOptions } from "../types";

interface NumericModeInputProps extends ModeInputProps {
  options: NumericFormatOptions;
}

export function NumericModeInput({ options, ...props }: NumericModeInputProps): ReactElement {
  const baseProps = useNumericFormat<InputProps>({ ...props, ...toLibraryNumericOptions(options) });

  return <NumberFormatBase<InputProps> {...baseProps} />;
}
