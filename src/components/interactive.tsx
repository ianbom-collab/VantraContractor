"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowDown, ArrowRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { inquiryUrl, projectTypes, validateInquiry, type Inquiry, type InquiryErrors } from "@/lib/inquiry";
import content from "@/data/content.json";

export type Photo = { src: string; alt: string; width: number; height: number; position: string };

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
}

export function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(current => (current + 1) % content.hero.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [reduced, paused]);

  return (
    <section className="hero" aria-label="Featured spaces" aria-roledescription="carousel">
      <h1 className="sr-only">VANTRA STUDIO — Spaces with Intention.</h1>
      {content.hero.map((photo, index) => <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" quality={85} preload={index === 0} loading={index === 0 ? undefined : "lazy"} className="hero-image" data-active={active === index || undefined} aria-hidden={active !== index} style={{ objectPosition: photo.position }} />)}
      <div className="hero-shade" />
      <button className="hero-pause" onClick={() => setPaused(value => !value)}>{paused ? "Play" : "Pause"} slideshow</button>
      <a className="explore" href="#services"><span>Explore</span><ArrowDown size={26} strokeWidth={1} /></a>
    </section>
  );
}

export function ProjectGallery({ images }: { images: Photo[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!api) return;
    const select = () => setActive(api.selectedScrollSnap());
    api.on("select", select);
    api.on("reInit", select);
    return () => { api.off("select", select); api.off("reInit", select); };
  }, [api]);
  return (
    <Carousel opts={{ loop: true, align: "start", duration: reduced ? 0 : 24 }} setApi={setApi} aria-label="Project images" className="project-gallery">
      <div className="gallery-frame">
        <CarouselContent className="gallery-track">
          {images.map((photo, index) => <CarouselItem className="gallery-slide" key={photo.src} aria-label={(index + 1) + " of " + images.length}>
            <a className="gallery-photo" href={photo.src} target="_blank" rel="noreferrer" aria-label={"View image " + (index + 1) + " full size"}>
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" preload={index === 0} loading={index < 3 ? "eager" : "lazy"} quality={85} style={{ objectPosition: photo.position }} />
            </a>
          </CarouselItem>)}
        </CarouselContent>
        <div className="gallery-arrows">
          <button aria-label="Previous image" onClick={() => api?.scrollPrev()}><ChevronLeft size={16} strokeWidth={1.25} /></button>
          <button aria-label="Next image" onClick={() => api?.scrollNext()}><ChevronRight size={16} strokeWidth={1.25} /></button>
        </div>
      </div>
      <div className="gallery-indicators">{images.map((photo, index) => <button key={photo.src} aria-label={"Go to image " + (index + 1)} aria-current={active === index} onClick={() => api?.scrollTo(index)}><span /></button>)}</div>
    </Carousel>
  );
}

export function Team() {
  const scroller = useRef<HTMLUListElement>(null);
  const [limits, setLimits] = useState({ start: true, end: true });
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const update = () => setLimits({ start: element.scrollLeft <= 1, end: element.scrollLeft >= element.scrollWidth - element.clientWidth - 1 });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => { observer.disconnect(); element.removeEventListener("scroll", update); };
  }, []);
  function scroll(direction: number) {
    const element = scroller.current;
    if (!element || !element.firstElementChild) return;
    element.scrollBy({ left: direction * (element.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap)), behavior: reduced ? "instant" : "smooth" });
  }
  return <>
    <div className="team-heading"><p className="eyebrow accent">The Minds Behind VANTRA</p><div className="team-controls"><button aria-label="Previous team member" disabled={limits.start} onClick={() => scroll(-1)}><ChevronLeft size={14} /></button><button aria-label="Next team member" disabled={limits.end} onClick={() => scroll(1)}><ChevronRight size={14} /></button></div></div>
    <ul className="team-scroller" ref={scroller}>{content.team.map(member => <li key={member.name}><div className="team-photo"><Image src={member.image} alt={member.alt} fill sizes="(min-width: 1024px) 24vw, 296px" /><div className="team-shade" /><div className="team-caption"><h3>{member.name}</h3><p>{member.role}<br />Studio persona</p><p className="sr-only">{member.description}</p></div></div></li>)}</ul>
  </>;
}

export function Contact({ project }: { project?: string }) {
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [handoffError, setHandoffError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Inquiry = { name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), projectType: String(data.get("projectType") ?? ""), message: String(data.get("message") ?? "") };
    const nextErrors = validateInquiry(values);
    setErrors(nextErrors);
    setHandoffError("");
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) { document.getElementById("inquiry-" + firstError)?.focus(); return; }
    const opened = window.open(inquiryUrl(values, project), "_blank");
    if (opened) opened.opener = null;
    else setHandoffError("Your browser blocked WhatsApp. Please allow pop-ups, then send your inquiry again.");
  }
  const describedBy = (field: keyof Inquiry) => errors[field] ? "inquiry-" + field + "-error" : undefined;
  return <section id="contact" className="section contact-section" aria-labelledby="contact-heading">
    <div className="contact-inner">
      <header className="contact-heading"><p className="eyebrow">Start a conversation</p><h2 id="contact-heading" className="section-title">Let&apos;s Shape Meaningful Spaces.</h2><p className="contact-description">Tell us about your space. Let&apos;s explore what it could become.</p></header>
      <form className="inquiry-form" onSubmit={submit} noValidate>
        <div className="form-field"><label className="floating-field"><Input id="inquiry-name" name="name" required autoComplete="name" maxLength={120} placeholder=" " aria-invalid={Boolean(errors.name)} aria-describedby={describedBy("name")} /><span>Name</span></label>{errors.name && <p id="inquiry-name-error" className="field-error" role="alert">{errors.name}</p>}</div>
        <div className="form-field"><label className="floating-field"><Input id="inquiry-email" name="email" type="email" required autoComplete="email" maxLength={254} placeholder=" " aria-invalid={Boolean(errors.email)} aria-describedby={describedBy("email")} /><span>Email</span></label>{errors.email && <p id="inquiry-email-error" className="field-error" role="alert">{errors.email}</p>}</div>
        <div className="form-field"><label className="floating-field select-field"><select id="inquiry-projectType" name="projectType" required defaultValue="Residential" aria-invalid={Boolean(errors.projectType)} aria-describedby={describedBy("projectType")}>{projectTypes.map(type => <option key={type}>{type}</option>)}</select><span>Project type</span><ChevronDown className="select-arrow" size={16} /></label>{errors.projectType && <p id="inquiry-projectType-error" className="field-error" role="alert">{errors.projectType}</p>}</div>
        <div className="form-field"><label className="floating-field message-field"><Textarea id="inquiry-message" name="message" required rows={3} maxLength={2000} placeholder=" " aria-invalid={Boolean(errors.message)} aria-describedby={describedBy("message")} /><span>Message</span></label>{errors.message && <p id="inquiry-message-error" className="field-error" role="alert">{errors.message}</p>}</div>
        <div className="form-actions"><Button className="send-inquiry" type="submit">Send inquiry<ArrowRight size={16} strokeWidth={1.25} /></Button><p>Share your brief<br />Continue on WhatsApp</p>{handoffError && <p className="field-error" role="alert">{handoffError}</p>}</div>
      </form>
    </div>
  </section>;
}
