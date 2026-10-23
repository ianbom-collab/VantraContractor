import { Hero, Contact } from "@/components/interactive";
import { About, LatestWork, Process, Services } from "@/components/site";

export default function HomePage() {
  return <main id="main-content"><Hero /><Services /><Process /><LatestWork /><Contact /><About /></main>;
}
