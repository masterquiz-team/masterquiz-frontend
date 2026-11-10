import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { TeamCard } from "./TeamCard";
import { team } from "../team";

it("показує ініціали й недоступну кнопку без вигаданого опису чи URL", () => {
  const html = renderToStaticMarkup(
    createElement(TeamCard, { member: team[1] }),
  );
  expect(html).toContain('aria-label="Patryk Wiszniewski (photo coming soon)"');
  expect(html).toContain(">PW</span>");
  expect(html).not.toContain("Description");
  expect(html).not.toContain("<a ");
  expect(html).toMatch(
    /<button[^>]*disabled=""[^>]*aria-disabled="true"[^>]*aria-label="Patryk Wiszniewski on GitHub \(link coming soon\)"/,
  );
});

it("виводить справжнє зовнішнє посилання з доступною назвою", () => {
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
  expect(html).not.toContain("photo coming soon");
});
