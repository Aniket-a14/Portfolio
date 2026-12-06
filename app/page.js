import HomeClient from "./HomeClient";
import Hero from "@/components/Hero";
import Trailer from "@/components/Trailer";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Blogs from "@/components/Blogs";
import { getAllProjects } from "@/lib/projects";

// The listing is read from MDX frontmatter on the server, so the rows render with
// their real titles in the initial HTML. The page is composed here (not in a client
// component) so static sections such as About and Experience send no
// JavaScript of their own.
export default function Home() {
  const projects = getAllProjects().map((project) => ({
    id: project.id,
    slug: project.slug,
    order: project.order ?? project.id,
    title: project.title,
    fullTitle: project.fullTitle || project.title,
    tagline: project.tagline || "",
    languages: project.languages || [],
    stack: project.stack || [],
  }));

  return (
    <HomeClient>
      <Hero />
      <Projects projects={projects} />
      <About />
      <Skills projects={projects} />
      <Experience />
      <Blogs />
      <Trailer />
    </HomeClient>
  );
}
