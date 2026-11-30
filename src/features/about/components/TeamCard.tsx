import Image from "next/image";
import type { TeamLinkKind, TeamMember } from "../team";
import styles from "./TeamCard.module.scss";

const iconSizes: Record<TeamLinkKind, number> = {
  linkedin: 27,
  github: 31,
  portfolio: 34,
};

const linkLabels: Record<TeamLinkKind, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  portfolio: "Portfolio",
};

export function TeamCard({
  member,
  priority = false,
}: {
  member: TeamMember;
  priority?: boolean;
}) {
  const headingId = `team-${member.name.toLowerCase().replace(/\W+/g, "-")}`;
  const initials = member.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <article className={styles.card} aria-labelledby={headingId}>
      <div className={styles.portrait}>
        <span className={styles.strokes} aria-hidden="true" />
        {member.photo ? (
          <Image
            src={member.photo}
            alt={member.name}
            width={160}
            height={160}
            sizes="160px"
            loading={priority ? "eager" : undefined}
            fetchPriority={priority ? "high" : undefined}
          />
        ) : (
          <span className={styles.initials} aria-hidden="true">
            {initials}
          </span>
        )}
      </div>
      <div className={styles.details}>
        <h2 className={styles.name} id={headingId}>
          {member.name}
        </h2>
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
                width={iconSizes[kind]}
                height={iconSizes[kind]}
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
