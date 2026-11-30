import { Hero } from "@/features/home/components/Hero";
import { Benefits } from "@/features/home/components/Benefits";
import { Reveal } from "@/components/ui/Entrance";

import { JoinCommunity } from "@/features/home/components/JoinCommunity";

export default function Home() {
  return (
    <Reveal as="main">
      <Hero />
      <Benefits />
      <JoinCommunity />
    </Reveal>
  );
}
