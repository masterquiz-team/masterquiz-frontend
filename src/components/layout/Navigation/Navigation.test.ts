import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Navigation } from "./Navigation";

vi.mock("next/navigation", () => ({ usePathname: vi.fn(() => "/about") }));

it("позначає About поточною сторінкою й веде на /about", () => {
  const html = renderToStaticMarkup(createElement(Navigation));
  expect(html).toMatch(
    /<a[^>]*(?=[^>]*href="\/about")(?=[^>]*aria-current="page")[^>]*>About/,
  );
  expect(html).not.toContain("/#about");
});
