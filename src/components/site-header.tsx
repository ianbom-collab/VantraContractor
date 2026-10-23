"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Mail, X } from "lucide-react";
import { WhatsApp } from "@/components/social-icons";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { brand, contactLinks } from "@/lib/brand";

const navigation = [["Work", "/works"], ["Services", "/#services"], ["Contact", "/#contact"], ["About", "/#about"]];

export const socialLinks = [
  { label: "Email VANTRA STUDIO", href: contactLinks.email, icon: Mail },
  { label: "Contact VANTRA STUDIO on WhatsApp", href: contactLinks.whatsapp, icon: WhatsApp },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled || undefined}>
      <Link href="/" className="wordmark" aria-label="VANTRA STUDIO home">
        <Image src="/branding/vantra-logo.svg" alt={brand.name} fill sizes="(max-width: 639px) 260px, 356px" priority />
      </Link>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className="menu-trigger" aria-label="Open menu">
          <span /><span /><span />
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="navigation-dialog translate-none" aria-describedby={undefined} onOpenAutoFocus={event => { event.preventDefault(); document.querySelector<HTMLAnchorElement>(".navigation-center nav a")?.focus(); }}>
          <DialogTitle className="sr-only">VANTRA STUDIO navigation</DialogTitle>
          <DialogClose className="menu-close" aria-label="Close menu"><X strokeWidth={1} size={28} /></DialogClose>
          <div className="navigation-center">
            <Image className="menu-symbol" src="/branding/vantra-monogram.svg" width={80} height={80} alt="VANTRA STUDIO monogram" />
            <nav aria-label="Primary">
              <ul>{navigation.map(([label, href]) => <li key={label}><Link href={href} onClick={() => setOpen(false)}>{label}</Link></li>)}</ul>
            </nav>
          </div>
          <ul className="menu-socials">{socialLinks.map(({ label, href, icon: Icon }) => <li key={label}><a href={href} aria-label={label} target="_blank" rel="noopener noreferrer"><Icon size={24} strokeWidth={1.7} /></a></li>)}</ul>
        </DialogContent>
      </Dialog>
    </header>
  );
}
