import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/site";
import { Contact, ProjectGallery } from "@/components/interactive";
import content from "@/data/content.json";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return content.projects.map(project => ({ slug: project.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = content.projects.find(project => project.slug === slug);
  return project ? { title: project.name, description: project.concept } : { title: "Project not found" };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = content.projects.find(project => project.slug === slug);
  if (!project) notFound();
  const details = [["Study Name", project.name], ["Context", project.context], ["Study Type", project.status], ["Material Focus", project.materials], ["Spatial Focus", project.spatialFocus], ["Initiative", project.initiative], ["Design Approach", project.concept]];
  return <main id="main-content"><section className="project-top section"><div className="container gallery-stack"><BackLink /><ProjectGallery images={project.images} /></div></section><section className="section project-details" aria-labelledby="project-title"><div className="container"><p className="eyebrow accent">Study details</p><h1 id="project-title">{project.name}</h1><dl>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div></section><Contact project={project.name} /></main>;
}
