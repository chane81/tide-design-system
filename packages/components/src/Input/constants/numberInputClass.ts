// class는 문자열 그대로 적는다. Tailwind가 빌드 결과를 스캔한다.

/** 브라우저 기본 spinner를 숨긴다. Chromium·WebKit은 spin button 가상 요소, Firefox는 `appearance: textfield`. */
export const numberInputClass =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";
