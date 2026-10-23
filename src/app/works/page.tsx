import type { Metadata } from "next";
import { BackLink, ProjectCard } from "@/components/site";
import content from "@/data/content.json";

export const metadata: Metadata = { title: "Selected Projects", description: "Residential, interior, and workspace studies exploring space, material, and light at VANTRA STUDIO." };

export default function WorksPage() {
  return <main id="main-content"><section className="page-heading section"><div className="container listing-heading"><BackLink home /><h1>Our Work</h1><p>Residential, interior, and workspace studies. An exploration of space, material, and the ways we live.</p></div></section><section className="work-list section" aria-label="All projects"><ul className="container projects-grid">{content.projects.map(project => <ProjectCard project={project} headingAs="h2" key={project.slug} />)}</ul></section></main>;
}
