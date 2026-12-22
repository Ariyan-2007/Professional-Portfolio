import Nav from "../components/Nav";
import Hero from "../components/Hero";
import CareerLog from "../components/CareerLog";
import Skills from "../components/Skills";
import EducationAwards from "../components/EducationAwards";
import Projects from "../components/Projects";
import Publications from "../components/Publications";
import Contact from "../components/Contact";
import MobileCTA from "../components/MobileCTA";

export const metadata = {
  title: "Ariyan Jahangir | Associate Software Engineer | .NET & C#",
  description:
    "I build scalable platforms, payment integrations, and distributed .NET systems used in production.",
  alternates: {
    canonical: "https://www.ariyan.app",
  },
};

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Nav />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <CareerLog />
        <Skills />
        <EducationAwards />
        <Projects />
        <Publications />
      </main>
      <Contact />
      <MobileCTA />
    </>
  );
}
