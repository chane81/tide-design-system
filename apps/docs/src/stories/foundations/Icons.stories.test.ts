import * as icons from "@tide-design/icons";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import * as stories from "./Icons.stories";

it("검색 묶음 스토리를 합치면 모든 아이콘이 정확히 한 번씩 나온다", () => {
  const rendered = Object.entries(stories)
    .filter(([exportName]) => exportName.startsWith("SearchPart"))
    .flatMap(([, story]) => {
      const { render } = story as unknown as { render: () => ReactElement };

      return [...renderToStaticMarkup(render()).matchAll(/<span>(\w+)<\/span>/g)].map(
        ([, name]) => name,
      );
    });

  expect(rendered.toSorted()).toEqual(Object.keys(icons).toSorted());
});
