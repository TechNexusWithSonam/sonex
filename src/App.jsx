import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Projects from './components/Projects';
import ProjectDetail from './components/ProjectDetail';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import PageHero from './components/PageHero';
import Footer, { CtaBand, FloatingActions } from './components/Footer';
import { useContent, useTexts } from './content/ContentContext';
import { useReveal } from './hooks/useReveal';
import { usePathname } from './utils/router';
import { TEXTS } from './data/site';

/**
 * Every page of the site. Each has its own URL. `text: 'About'` means the banner title and intro come
 * from the admin texts `pageAboutTitle` / `pageAboutIntro` (also used as the browser-tab title).
 * The home page has no banner and uses the SEO title from the admin.
 */
const PAGES = {
  '/': {
    render: () => (
      <>
        <Hero />
        <Services />
        <Projects />
        <Testimonials />
        <CtaBand />
      </>
    ),
  },
  '/about': {
    text: 'About',
    render: () => (
      <>
        <About />
        <Testimonials />
        <CtaBand />
      </>
    ),
  },
  '/services': {
    text: 'Services',
    render: () => (
      <>
        <Services />
        <CtaBand />
      </>
    ),
  },
  '/projects': {
    text: 'Projects',
    render: () => (
      <>
        <Projects />
        <CtaBand />
      </>
    ),
  },
  '/pricing': {
    text: 'Pricing',
    render: () => (
      <>
        <Pricing />
        <CtaBand />
      </>
    ),
  },
  '/contact': {
    text: 'Contact',
    render: () => <Contact />,
  },
};

function NotFound() {
  return (
    <>
      <PageHero title="Page not found" text="The page you are looking for does not exist or has moved." />
      <CtaBand />
    </>
  );
}

/** Sets the browser-tab title for a page; the home page uses the SEO title from the admin. */
function usePageTitle(title) {
  const { seo, company } = useContent();
  useEffect(() => {
    if (title === null) return; // project pages set their own title
    document.title = title ? `${title} | ${company.fullName}` : seo.title;
  }, [title, seo.title, company.fullName]);
}

export default function App() {
  const rawPath = usePathname();
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
  const projectSlug = path.match(/^\/projects\/([^/]+)$/)?.[1];
  const page = PAGES[path];
  const t = useTexts();
  // An emptied banner title falls back to the default so every page keeps its heading.
  const title = page?.text ? t(`page${page.text}Title`).trim() || TEXTS[`page${page.text}Title`] : '';
  const intro = page?.text ? t(`page${page.text}Intro`) : '';
  useReveal(path);
  usePageTitle(projectSlug ? null : page ? title : 'Page not found');

  // Every new page starts at the top (or at #id when a link points to one).
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [path]);

  let content;
  if (projectSlug) content = <ProjectDetail slug={decodeURIComponent(projectSlug)} />;
  else if (page) {
    content = (
      <>
        {title && <PageHero title={title} text={intro} />}
        {page.render()}
      </>
    );
  } else content = <NotFound />;

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      {/* Keyed by path so each page mounts fresh (filters reset, animations replay). */}
      <main id="main" key={path}>
        {content}
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
