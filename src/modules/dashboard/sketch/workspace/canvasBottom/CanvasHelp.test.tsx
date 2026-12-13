import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import CanvasHelp from "./CanvasHelp";

const search = vi.hoisted(() => ({ query: "" }));

vi.mock("st/components/ActionMenu", () => ({
  default: (props: {
    sections: { id: string; content: ReactNode }[];
    renderSearchResults: (query: string) => ReactNode;
  }) =>
    search.query
      ? props.renderSearchResults(search.query)
      : props.sections.find(({ id }) => id === "cut")?.content,
}));

it.each([
  ["", "برش مستقیم با قیچی"],
  ["برش حروف", "منحنی"],
  ["weld", "جوش دادن"],
  ["حاشيه خروجی", "ضخامت"],
  ["زاویه برش", "Shift"],
])("shows the relevant guide for '%s'", (query, expected) => {
  search.query = query;
  expect(renderToStaticMarkup(<CanvasHelp />)).toContain(expected);
});
