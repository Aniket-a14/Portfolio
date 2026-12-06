# Aniket Saha — Portfolio

Case studies, writing, and experience from my work on AI systems and the web. [View the portfolio](https://www.aniketdesign.in/).

The homepage leads with project evidence. SRA shows the traceability workflow and links to the source at a specific revision. The other case studies distinguish measurements, implementation choices, and limitations. Project narratives live in `content/projects/`. The visual design uses a print-style palette and an on-demand film and soundtrack.

## Development

This project uses Next.js App Router, React, Tailwind CSS, and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Verification

Run `pnpm lint` and `pnpm build`, then start the production build with `pnpm start --port 4754`. The browser smoke check uses Python Playwright and a local Chrome installation.

```sh
python3 scripts/check-homepage.py http://localhost:4754 --channel chrome
```

The check covers four viewport sizes, the work shortcut, all four project links, the soundtrack controls, the theme switch, and the trailer dialog when a film URL is configured. Add `--output` with a directory path to capture screenshots.

For design review, check that the project evidence appears in the first viewport or just below it, the covers and controls leave project text unobstructed, and published claims lead to an implementation or a documented limitation.
