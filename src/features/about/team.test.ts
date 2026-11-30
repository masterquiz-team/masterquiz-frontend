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
  expect(
    team.flatMap(({ name, links }) =>
      links.filter(({ href }) => href).map(({ href }) => [name, href]),
    ),
  ).toEqual([
    [
      "Patryk Wiszniewski",
      "https://www.linkedin.com/in/patryk-wiszniewski-90644a300/",
    ],
    ["Patryk Wiszniewski", "https://github.com/PatrykWski"],
    ["Dmytro Chumachenko", "https://github.com/chumachenkoUA"],
    ["Zeynep Memetova", "https://www.linkedin.com/in/zeynepmemetova/"],
  ]);
  expect(team.filter(({ photo }) => photo).map(({ name }) => name)).toEqual([
    "Kinga Kaszuba",
    "Patryk Wiszniewski",
    "Dmytro Chumachenko",
    "Zeynep Memetova",
    "Anna Akymova",
  ]);
  expect(
    team
      .filter(({ description }) => description)
      .map(({ name, description }) => [name, description]),
  ).toEqual([
    ["Kinga Kaszuba", "Turning ideas into great experiences."],
    ["Patryk Wiszniewski", "Making complex logic simple and reliable."],
    ["Dmytro Chumachenko", "Turning designs into fast, friendly interfaces."],
    ["Zeynep Memetova", "Keeping teams focused and projects moving."],
    ["Anna Akymova", "Responsible for testing and preventing errors."],
  ]);
});
