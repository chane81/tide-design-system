"use client";
import type { ReactElement } from "react";
import { NumberFormatBase } from "react-number-format";

import type { InputProps } from "../../Input/Input";
import { applyMask, maskDigits, maxMaskDigits, sortMasks } from "../libs/maskFormat";
import type { MaskFormatOptions, ModeInputProps } from "../types";

interface MaskModeInputProps extends ModeInputProps, MaskFormatOptions {}

export function MaskModeInput({ mask, ...props }: MaskModeInputProps): ReactElement {
  const masks = sortMasks(mask);
  const maxDigits = maxMaskDigits(masks);

  return (
    <NumberFormatBase<InputProps>
      {...props}
      format={(digits) => applyMask(digits, masks)}
      removeFormatting={(text, change) => {
        const digits = maskDigits(text);
        // 자릿수를 넘는 입력은 받지 않고 앞 값을 지킨다. 뒤 숫자를 밀어내지 않는다.
        if (digits.length > maxDigits && change) return maskDigits(change.lastValue);

        return digits.slice(0, maxDigits);
      }}
    />
  );
}
