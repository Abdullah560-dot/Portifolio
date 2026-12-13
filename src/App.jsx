import { lazy, Suspense, useEffect, useRef, useState } from 'react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import LoadingScreen from '@/components/effects/LoadingScreen';

// Desktop-only heavy effects — never loaded on mobile
const FloatingParticles = lazy(() => import('@/components/effects/FloatingParticles'));
const CustomCursor = lazy(() => import('@/components/effects/CustomCursor'));
const ScrollProgressBar = lazy(() => import('@/components/effects/ScrollProgressBar'));

// Lazy-loaded sections for code splitting
const Hero = lazy(() => import('@/components/sections/Hero'));
const About = lazy(() => import('@/components/sections/About'));
const Skills = lazy(() => import('@/components/sections/Skills'));
const Projects = lazy(() => import('@/components/sections/Projects'));
const Services = lazy(() => import('@/components/sections/Services'));
const Process = lazy(() => import('@/components/sections/Process'));
const Philosophy = lazy(() => import('@/components/sections/Philosophy'));
const Testimonials = lazy(() => import('@/components/sections/Testimonials'));
const Contact = lazy(() => import('@/components/sections/Contact'));

function SectionFallback() {
  return (
    <div className="min-h-[65svh] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function DeferredSection({ id, component: Component }) {
  const sectionRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(
    () => typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sectionRef}
      data-section-id={id}
      className="min-h-[65svh]"
    >
      {shouldLoad && (
        <Suspense fallback={<SectionFallback />}>
          <Component />
        </Suspense>
      )}
    </div>
  );
}

// Check once at module level — avoids reactive re-renders
const isDesktop =
  typeof window !== 'undefined' &&
  window.matchMedia('(min-width: 1024px)').matches;

function App() {
  const [showEnhancements, setShowEnhancements] = useState(false);

  useEffect(() => {
    // Only load visual enhancements on desktop — saves mobile from heavy work
    if (!isDesktop) return;

    const scheduleEnhancements = () => setShowEnhancements(true);
    const idleCallback = window.requestIdleCallback?.(scheduleEnhancements, {
      timeout: 2000,
    });
    const timeout =
      idleCallback === undefined
        ? window.setTimeout(scheduleEnhancements, 1000)
        : undefined;

    return () => {
      if (idleCallback !== undefined) window.cancelIdleCallback?.(idleCallback);
      if (timeout !== undefined) window.clearTimeout(timeout);
    };
  }, []);

  return (
    <>
      <LoadingScreen />
      {showEnhancements && (
        <Suspense fallback={null}>
          <CustomCursor />
          <ScrollProgressBar />
          <FloatingParticles count={24} />
        </Suspense>
      )}

      {/* Noise texture overlay — hidden on mobile via CSS */}
      <div className="noise-overlay" />

      <Navbar />

      <main>
        <Suspense fallback={<SectionFallback />}>
          <Hero />
        </Suspense>
        <DeferredSection id="about" component={About} />
        <DeferredSection id="skills" component={Skills} />
        <DeferredSection id="projects" component={Projects} />
        <DeferredSection id="services" component={Services} />
        <DeferredSection id="process" component={Process} />
        <DeferredSection id="philosophy" component={Philosophy} />
        <DeferredSection id="testimonials" component={Testimonials} />
        <DeferredSection id="contact" component={Contact} />
      </main>

      <Footer />
    </>
  );
}

export default App;
