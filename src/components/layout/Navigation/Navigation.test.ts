import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Navigation } from "./Navigation";

vi.mock("next/navigation", () => ({ usePathname: vi.fn(() => "/about") }));

it("links About to /about and marks only it as the current page", () => {
  const html = renderToStaticMarkup(createElement(Navigation));
  const current = [...html.matchAll(/<a\b[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => tag.includes('aria-current="page"'));
  expect(current).toHaveLength(1);
  expect(current[0]).toContain('href="/about"');
  expect(html).not.toContain("/#about");
});
