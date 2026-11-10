import type { Metadata } from "next";
import { Reveal } from "@/components/ui/Entrance";
import { TeamCard } from "@/features/about/components/TeamCard";
import { team } from "@/features/about/team";
import styles from "./page.module.scss";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <Reveal as="main" className={styles.page}>
      <div className={styles.heading}>
        <span className={styles.starsLeft} aria-hidden="true" />
        <span className={styles.starsRight} aria-hidden="true" />
        <h1>Meet the team</h1>
        <p>The people behind MasterQuiz!</p>
      </div>
      <ul className={styles.grid} aria-label="MasterQuiz team">
        {team.map((member, index) => (
          <li key={member.name}>
            <TeamCard member={member} priority={index === 0} />
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
