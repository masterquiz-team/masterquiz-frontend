import Image from "next/image";
import type { TeamLinkKind, TeamMember } from "../team";
import styles from "./TeamCard.module.scss";

const linkLabels: Record<TeamLinkKind, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  portfolio: "Portfolio",
};

export function TeamCard({ member }: { member: TeamMember }) {
  const initials = member.name
    .split(" ")
    .map((part) => part[0])
    .join("");

  return (
    <article className={styles.card} aria-label={member.name}>
      <div className={styles.portrait}>
        <span className={styles.strokes} aria-hidden="true" />
        {member.photo ? (
          <Image
            src={member.photo}
            alt={member.name}
            width={160}
            height={160}
            sizes="160px"
          />
        ) : (
          <span
            className={styles.initials}
            role="img"
            aria-label={`${member.name} (photo coming soon)`}
          >
            {initials}
          </span>
        )}
      </div>
      <div className={styles.details}>
        <h2 className={styles.name}>{member.name}</h2>
        <p className={styles.role}>{member.role}</p>
        {member.description && (
          <p className={styles.description}>{member.description}</p>
        )}
        <ul className={styles.links} aria-label={`${member.name} links`}>
          {member.links.map(({ kind, href }) => {
            const label = `${member.name} on ${linkLabels[kind]}`;
            const icon = (
              <Image
                src={`/images/about/${kind}.svg`}
                alt=""
                width={kind === "portfolio" ? 34 : kind === "github" ? 31 : 27}
                height={kind === "portfolio" ? 34 : kind === "github" ? 31 : 27}
              />
            );
            return (
              <li key={kind}>
                {href ? (
                  <a
                    className={styles.link}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                  >
                    {icon}
                  </a>
                ) : (
                  <button
                    className={styles.link}
                    type="button"
                    disabled
                    aria-disabled="true"
                    aria-label={`${label} (link coming soon)`}
                  >
                    {icon}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
