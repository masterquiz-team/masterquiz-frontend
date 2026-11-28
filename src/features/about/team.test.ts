import { expect, it } from "vitest";
import { team } from "./team";

it("holds only the confirmed data for the six members", () => {
  expect(
    team.map(({ name, role, links }) => [
      name,
      role,
      links.map(({ kind }) => kind),
    ]),
  ).toEqual([
    ["Kinga Kaszuba", "UX/UI Designer", ["linkedin", "portfolio"]],
    ["Patryk Wiszniewski", "Backend Developer", ["linkedin", "github"]],
    ["Dmytro Chumachenko", "Frontend Developer", ["linkedin", "github"]],
    ["Zeynep Memetova", "Project Manager", ["linkedin"]],
    ["Yulia Gutman", "Data Analyst", ["linkedin", "portfolio"]],
    ["Anna Akymova", "QA Engineer", ["linkedin", "portfolio"]],
  ]);
  // No URLs are known yet. Drop this check once real links are added.
  expect(
    team.flatMap(({ links }) => links).every(({ href }) => href === undefined),
  ).toBe(true);
  expect(team.filter(({ photo }) => photo).map(({ name }) => name)).toEqual([
    "Kinga Kaszuba",
    "Zeynep Memetova",
    "Anna Akymova",
  ]);
  expect(
    team
      .filter(({ description }) => description)
      .map(({ name, description }) => [name, description]),
  ).toEqual([
    ["Kinga Kaszuba", "Turning ideas into great experiences."],
    ["Zeynep Memetova", "Keeping teams focused and projects moving."],
    ["Anna Akymova", "Responsible for testing and preventing errors."],
  ]);
});
