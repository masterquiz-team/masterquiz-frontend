export type TeamLinkKind = "linkedin" | "portfolio" | "github";

export type TeamMember = {
  name: string;
  role: string;
  photo?: string;
  description?: string;
  links: readonly { kind: TeamLinkKind; href?: string }[];
};

export const team: readonly TeamMember[] = [
  {
    name: "Kinga Kaszuba",
    role: "UX/UI Designer",
    photo: "/images/about/kinga.webp",
    description: "Turning ideas into great experiences.",
    links: [{ kind: "linkedin" }, { kind: "portfolio" }],
  },
  {
    name: "Patryk Wiszniewski",
    role: "Backend Developer",
    photo: "/images/about/patryk.webp",
    description: "Making complex logic simple and reliable.",
    links: [
      {
        kind: "linkedin",
        href: "https://www.linkedin.com/in/patryk-wiszniewski-90644a300/",
      },
      { kind: "github", href: "https://github.com/PatrykWski" },
    ],
  },
  {
    name: "Dmytro Chumachenko",
    role: "Frontend Developer",
    photo: "/images/about/dmytro.webp",
    description: "Turning designs into fast, friendly interfaces.",
    links: [
      { kind: "linkedin" },
      { kind: "github", href: "https://github.com/chumachenkoUA" },
    ],
  },
  {
    name: "Zeynep Memetova",
    role: "Project Manager",
    photo: "/images/about/zeynep.webp",
    description: "Keeping teams focused and projects moving.",
    links: [
      { kind: "linkedin", href: "https://www.linkedin.com/in/zeynepmemetova/" },
    ],
  },
  {
    name: "Yulia Gutman",
    role: "Data Analyst",
    links: [{ kind: "linkedin" }, { kind: "portfolio" }],
  },
  {
    name: "Anna Akymova",
    role: "QA Engineer",
    photo: "/images/about/anna.webp",
    description: "Responsible for testing and preventing errors.",
    links: [{ kind: "linkedin" }, { kind: "portfolio" }],
  },
];
