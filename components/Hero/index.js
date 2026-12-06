"use client";

import Image from "next/image";
import { heroData } from "@/lib/data";

export default function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="portfolio-cover">
      <div className="portfolio-shell portfolio-cover-grid">
        <div className="portfolio-cover-copy">
          <h1 id="hero-title" className="display portfolio-name">
            Aniket <em>Saha</em>
          </h1>
          <p className="portfolio-cover-statement">I build AI systems that check their own work.</p>
          <p className="portfolio-cover-context">
            My projects check requirements against source code, verify answers against local data, and measure how a voice agent handles interruptions.
          </p>
          <div className="portfolio-cover-links">
            <a
              href="#projects"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                window.dispatchEvent(new CustomEvent("nav-scroll", { detail: { target: "projects" } }));
              }}
              className="portfolio-primary-link"
            >
              Explore the work <span aria-hidden="true">↓</span>
            </a>
            <a href={heroData.links.resume} target="_blank" rel="noopener noreferrer" className="portfolio-text-link">Résumé (PDF) <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="portfolio-cover-portrait">
          <Image src="/portrait-hero-bw.jpg" alt="Aniket Saha" fill preload sizes="(max-width: 639px) 21vw, 278px" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
