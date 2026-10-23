import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { WhatsApp } from "@/components/social-icons";
import { brand, contactLinks } from "@/lib/brand";
import { Team } from "@/components/interactive";
import content from "@/data/content.json";

export type Project = (typeof content.projects)[number];

export function BackLink({ home = false }: { home?: boolean }) {
  return <Link className="back-link" href={home ? "/" : "/works"}><ArrowLeft size={14} strokeWidth={1.25} />{home ? "Back to home" : "Back to our work"}</Link>;
}

export function ProjectCard({ project, headingAs: Heading = "h3" }: { project: Project; headingAs?: "h2" | "h3" }) {
  const photo = project.images[0];
  return <li className="project-card"><Link href={"/works/" + project.slug} aria-label={project.name + " - " + project.category + ", " + project.context + ", " + project.format}>
    <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1920px) 400px, (min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw" quality={85} style={{ objectPosition: photo.position }} />
    <div className="project-shade" /><div className="project-caption"><Heading>{project.name}</Heading><p>{project.category}<span aria-hidden="true"> &middot; </span>{project.context}<span aria-hidden="true"> &middot; </span>{project.format}</p></div>
  </Link></li>;
}

export function Services() {
  return <section id="services" className="section services-section" aria-labelledby="services-heading"><div className="container section-stack">
    <header className="section-heading"><p className="eyebrow">Services</p><h2 className="section-title" id="services-heading">Architecture for everyday living.</h2></header>
    <div className="services-crop"><ul className="services-grid">{content.services.map(service => <li key={service.title}><Image src={service.icon} alt="" width={64} height={64} /><h3>{service.title}</h3><p>{service.description}</p></li>)}</ul></div>
  </div></section>;
}

export function Process() {
  return <section id="process" className="section process-section" aria-labelledby="process-heading"><div className="container section-stack"><header className="section-heading centered"><p className="eyebrow accent">Process</p><h2 className="section-title" id="process-heading">A considered path to realization</h2></header><ol className="process-grid">{content.process.map((stage, index) => <li key={stage.title}><span className="stage-number">{String(index + 1).padStart(2, "0")}</span><span className="stage-rule" /><h3>{stage.title}</h3><p>{stage.description}</p></li>)}</ol></div></section>;
}

export function LatestWork() {
  return <section id="projects" className="section latest-section" aria-labelledby="projects-heading"><div className="container project-stack"><header className="projects-heading"><h2 className="section-title" id="projects-heading">Our Work</h2><Link className="view-all" href="/works">View All<ArrowRight size={14} strokeWidth={1.25} /></Link></header><ul className="projects-grid">{content.projects.slice(0, 4).map(project => <ProjectCard project={project} key={project.slug} />)}</ul></div></section>;
}

export function About() {
  return <section id="about" className="section about-section" aria-labelledby="about-heading"><div className="container about-grid"><p className="eyebrow accent about-eyebrow">About VANTRA STUDIO</p><div className="about-copy"><h2 id="about-heading">A Different View of Space.</h2><div className="about-paragraphs"><p>{content.about[1]}</p><p>{content.about[2]}</p></div><Link className="profile-link" href="/#contact">Discuss your space<ArrowRight size={14} strokeWidth={1.25} /></Link></div><Team /></div></section>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="container"><div className="footer-main"><div className="footer-information"><p>{brand.name}</p><a href={contactLinks.whatsapp} target="_blank" rel="noopener noreferrer">{brand.phoneLabel}</a><address><a href={contactLinks.email}>{brand.email}</a> &middot; Quiet architecture and interiors.</address><div className="footer-socials"><a href={contactLinks.email} aria-label="Email VANTRA STUDIO"><Mail size={16} strokeWidth={1.5} /></a><a href={contactLinks.whatsapp} aria-label="Contact VANTRA STUDIO on WhatsApp" target="_blank" rel="noopener noreferrer"><WhatsApp size={16} strokeWidth={1.5} /></a></div></div><Link href="/" className="footer-wordmark" aria-label="VANTRA STUDIO home"><Image src="/branding/vantra-logo.svg" alt="VANTRA STUDIO" fill sizes="300px" /></Link></div><div className="footer-copyright">&copy; {new Date().getFullYear()} <Link href="/">VANTRA STUDIO</Link></div></div></footer>;
}
