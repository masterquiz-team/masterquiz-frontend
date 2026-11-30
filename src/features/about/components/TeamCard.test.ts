import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { TeamCard } from "./TeamCard";
import { team } from "../team";

it("shows initials and a disabled button when photo, description and URL are missing", () => {
  const html = renderToStaticMarkup(
    createElement(TeamCard, { member: team[4] }),
  );
  expect(html).toContain('aria-hidden="true">YG</span>');
  expect(html).toContain('aria-labelledby="team-yulia-gutman"');
  expect(html).not.toContain("Description");
  expect(html).not.toContain("<a ");
  expect(html).toMatch(
    /<button[^>]*disabled=""[^>]*aria-label="Yulia Gutman on LinkedIn \(link coming soon\)"/,
  );
});

it("renders a real external link with an accessible name", () => {
  const html = renderToStaticMarkup(
    createElement(TeamCard, {
      member: {
        ...team[0],
        links: [{ kind: "linkedin", href: "https://example.com/kinga" }],
      },
    }),
  );
  expect(html).toMatch(
    /<a[^>]*href="https:\/\/example.com\/kinga"[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*aria-label="Kinga Kaszuba on LinkedIn"/,
  );
  expect(html).toContain('alt="Kinga Kaszuba"');
  expect(html).toContain("Turning ideas into great experiences.");
  expect(html).not.toContain(">KK</span>");
});
