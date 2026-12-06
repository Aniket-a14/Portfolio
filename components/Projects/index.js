"use client";

import { useRouter } from "next/navigation";
import { useTransitionContext } from "@/components/providers/TransitionProvider";

const evidence = {
  sra: {
    description: "A requirements tool that checks whether the source code still backs up the specification.",
    label: "Traceability workflow",
    rows: [
      ["sra check --deep --suggest", "Re-check links to source and suggest replacements."],
      ["sra push", "Publish the updated traceability links."],
    ],
  },
  "ai-friend": {
    description: "A local voice companion with memory and interruption handling.",
    rows: [
      ["5.44 ms", "Measured cognitive gating latency"],
      ["Unmeasured", "End-to-end speech latency"],
    ],
  },
  "wizard-w2": {
    description: "A local data agent that checks the evidence behind its answers.",
    check: "Wizard recomputes the headline result using a second method. If the two answers disagree, it shows the mismatch.",
  },
  "crime-analysis-project": {
    description: "A crime-analysis dashboard with a clear limit on what its data can support.",
    months: 9,
  },
};

function CaseLink({ project, children, className }) {
  const { navigate } = useTransitionContext();
  const router = useRouter();
  const href = `/project/${project.slug}`;
  const warm = () => router.prefetch(href);

  return (
    <a href={href} onFocus={warm} onMouseEnter={warm} className={className} onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      navigate(href, `• ${project.title}`, "down", "project");
    }}>
      {children}
    </a>
  );
}

function EvidenceRows({ rows, commands = false }) {
  return (
    <dl className="portfolio-evidence-rows">
      {rows.map(([term, detail]) => (
        <div key={term}>
          <dt>{commands ? <code>{term}</code> : term}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Projects({ projects = [] }) {
  const lead = projects.find((project) => project.slug === "sra") || projects[0];
  if (!lead) return null;
  const leadEvidence = evidence[lead.slug];
  const remaining = projects.filter((project) => project !== lead);

  return (
    <section id="projects" aria-labelledby="projects-title" className="portfolio-shell portfolio-work">
      <header className="portfolio-work-heading">
        <h2 id="projects-title" className="display">Selected work</h2>
        <span className="folio">{projects.length} case studies</span>
      </header>
      <article className="portfolio-project-lead">
        <div className="portfolio-project-lead-copy">
          <h3 className="display">{lead.slug === "sra" ? "Smart Requirements Analyzer" : lead.fullTitle || lead.title}</h3>
          <p>{leadEvidence?.description || lead.tagline}</p>
          <CaseLink project={lead} className="portfolio-text-link">Read the case study <span aria-hidden="true">↗</span></CaseLink>
        </div>
        {leadEvidence?.rows && (
          <div className="portfolio-project-exhibit">
            {leadEvidence.label && <p className="folio">{leadEvidence.label}</p>}
            <EvidenceRows rows={leadEvidence.rows} commands={lead.slug === "sra"} />
            {lead.slug === "sra" && (
              <div className="portfolio-source">
                <a className="portfolio-text-link" href="https://github.com/Aniket-a14/SRA/blob/61239e40e778b5e7ce12adf8ef1b55d61a8d2f81/cli/src/commands/check.js#L527-L529">
                  check.js · evidence ranking <span aria-hidden="true">↗</span>
                </a>
                <pre><code>{`return findEvidence(scan, text, { limit: SUGGEST_MAX_FILES })
  .filter(e => e.score >= SUGGEST_MIN_SCORE)
  .map(e => e.file);`}</code></pre>
              </div>
            )}
          </div>
        )}
      </article>
      <div className="portfolio-project-index">
        {remaining.map((project) => {
          const item = evidence[project.slug];
          return (
            <article key={project.slug}>
              <h3 className="display">
                <CaseLink project={project} className="portfolio-project-title">{project.title} <span aria-hidden="true">↗</span></CaseLink>
              </h3>
              <p>{item?.description || project.tagline}</p>
              {item?.rows && <EvidenceRows rows={item.rows} />}
              {item?.check && <blockquote className="portfolio-project-check">{item.check}</blockquote>}
              {item?.months && (
                <figure className="portfolio-project-window">
                  <div className="portfolio-months" aria-hidden="true">
                    {Array.from({ length: item.months }, (_, month) => <span key={month} />)}
                  </div>
                  <figcaption>{item.months} monthly observations per crime type. Too few to separate seasonality from trend.</figcaption>
                </figure>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
