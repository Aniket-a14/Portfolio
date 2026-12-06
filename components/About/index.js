import Image from "next/image";
import { aboutText } from "@/lib/data";

const [, ...paragraphs] = aboutText.split(/\n\s*\n/).map((paragraph) => paragraph.trim());

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="portfolio-shell portfolio-about">
      <div>
        <h2 id="about-title" className="display">About me</h2>
        <div className="portfolio-about-copy">
          <p>I started building websites in my second year of university. I wanted to make something that felt as alive as the sites I kept opening on Awwwards and Dribbble.</p>
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
      <div className="portfolio-about-portrait">
        <Image src="/portrait-about-cafe.jpg" alt="Aniket Saha seated by a café window" fill sizes="(max-width: 639px) 42vw, 260px" className="object-cover" />
      </div>
    </section>
  );
}
