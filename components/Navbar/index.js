"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Disc3 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { profileData } from "@/lib/data";
import ProfileSheet from "@/components/ProfileSheet";
import ThemeToggle from "@/components/ThemeToggle";
import SearchButton, { PALETTE_EVENT } from "@/components/CommandPalette/SearchButton";
import CopyEmail from "@/components/CopyEmail";
import { useTransitionContext } from "@/components/providers/TransitionProvider";

// `href` without a leading slash is a section on the home page; with one it is a route.
const navLinks = [
  { name: "Work", href: "projects" },
  { name: "About", href: "about" },
  { name: "Experience", href: "experience" },
  { name: "Blogs", href: "/blogs" },
  { name: "Contact", href: "/contact" },
];
const SPY_IDS = ["hero", "projects", "about", "skills", "experience", "blogs", "contact"];
const SPY_TO_NAV = { hero: null, about: "about", skills: "about", projects: "projects", experience: "experience", blogs: "blogs", contact: null };

const realHref = (href) => (href.startsWith("/") ? href : `/#${href}`);

const Navbar = () => {
  const { navigate } = useTransitionContext();
  const pathname = usePathname();
  const lenis = useLenis();
  const [isOpen, setIsOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [spy, setSpy] = useState(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  // Scroll-spy: only meaningful on the home page where the sections exist.
  useEffect(() => {
    if (pathname !== "/") { setSpy(null); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSpy(SPY_TO_NAV[e.target.id] ?? null)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    SPY_IDS.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (isOpen || isSheetOpen) lenis?.stop(); else lenis?.start();
    return () => lenis?.start();
  }, [isOpen, isSheetOpen, lenis]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // Real anchors keep middle-click / open-in-new-tab / crawlability; a plain left
  // click is intercepted so the page-turn transition still runs.
  const onNav = (e, link, afterClose) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const text = `• ${link.name.toUpperCase()}`;
    if (afterClose) { setIsOpen(false); setTimeout(() => navigate(link.href, text, "down"), 350); }
    else navigate(link.href, text, "down");
  };

  const isActive = (link) => (link.href.startsWith("/") ? pathname === link.href : pathname === "/" && spy === link.href);

  const indexButton = (cls) => (
    <button
      onClick={() => setIsOpen((o) => !o)}
      aria-expanded={isOpen}
      aria-controls="mobile-index"
      className={`folio border border-ink px-3 py-1.5 ${cls}`}
    >
      {isOpen ? "Close" : "Index"}
    </button>
  );

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-ink bg-ground">
      <div className="portfolio-shell portfolio-masthead">
        <button
          type="button"
          onClick={() => setIsSheetOpen(true)}
          className="flex items-center gap-2.5 text-left"
          aria-label="Aniket Saha, open profile"
        >
          <Avatar className="size-7 border border-ink/20">
            <AvatarImage src="/logo-112.jpg" loading="eager" alt="" />
            <AvatarFallback className="bg-ink/5 text-[11px]">AS</AvatarFallback>
          </Avatar>
          <span className="display text-[1.6rem] leading-none tracking-[-0.02em]">Aniket Saha</span>
        </button>
        <nav aria-label="Primary" className="portfolio-masthead-nav">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={realHref(link.href)}
              onClick={(event) => onNav(event, link)}
              aria-current={isActive(link) ? (link.href.startsWith("/") ? "page" : "location") : undefined}
            >
              {link.name}
            </a>
          ))}
        </nav>
        <div className="portfolio-masthead-controls">
          <div className="hidden md:block"><SearchButton labelFrom="lg" /></div>
          <button
            type="button"
            aria-label="Open soundtrack"
            aria-controls="music-player"
            onClick={() => window.dispatchEvent(new Event("music:open"))}
            className="portfolio-soundtrack-control"
          >
            <Disc3 size={16} aria-hidden="true" />
          </button>
          <ThemeToggle />
          <div className="md:hidden">{indexButton("")}</div>
        </div>
      </div>

      <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-vermilion-bright" aria-hidden="true" />

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-index"
            key="mobile-index"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="absolute left-0 right-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto border-b border-ink bg-ground md:hidden"
            data-lenis-prevent
          >
            <div className="px-[4vw] pb-8 pt-3">
              <button
                type="button"
                onClick={() => { setIsOpen(false); setTimeout(() => window.dispatchEvent(new Event(PALETTE_EVENT)), 350); }}
                className="folio mt-3 flex min-h-[44px] w-full items-center justify-between border border-ink px-4 text-left"
              >
                Search the site <span aria-hidden="true">⌕</span>
              </button>
              <p className="folio my-3 text-ink/70">Contents</p>
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={realHref(link.href)}
                  onClick={(e) => onNav(e, link, true)}
                  className="flex items-baseline justify-between border-t border-ink/15 py-3.5"
                >
                  <span className="display text-[2.6rem] font-light leading-none">{link.name}</span>
                </a>
              ))}
              <div className="folio mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink pt-4 text-ink/70">
                {[["LinkedIn", profileData.contact.linkedin], ["GitHub", profileData.contact.github], ["X", profileData.contact.x]].map(([n, u]) => (
                  <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="hover:text-vermilion">{n} ↗</a>
                ))}
              </div>
              <div className="mt-4"><CopyEmail email={profileData.contact.email} className="font-body text-base underline underline-offset-4" /></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProfileSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} />
    </header>
  );
};

export default Navbar;
