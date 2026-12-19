import { useEffect, useRef } from 'react';
import { useAuth } from '../../lib/auth';
import { RefractFilter } from '../../components/AppShell';
import Hero from './sections/Hero';
import PayWays from './sections/PayWays';
import Ticker from './sections/Ticker';
import CashScene from './sections/CashScene';
import Assembled from './sections/Assembled';
import Assistant from './sections/Assistant';
import Goals from './sections/Goals';
import Close from './sections/Close';
import './intro.css';

/** Public landing page, ported from the approved Kosh intro design. All figures on it are sample data. */
export default function IntroPage() {
  const { token } = useAuth();
  const cta = token ? '/app' : '/register';
  const ctaLabel = token ? 'Open Kosh' : 'Get started';

  const root = useRef<HTMLDivElement>(null);
  // Decorative loops (the chart pulse, the card float, the ticker, the orb, the falling notes) run only while their
  // section is on screen; data-run is set here, outside React's className, so re-renders never clear it.
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) (e.target as HTMLElement).toggleAttribute('data-run', e.isIntersecting);
    });
    root.current?.querySelectorAll('section').forEach((s) => io.observe(s));
    // The assistant and goals boxes play their fly-in once, as each one comes into view.
    const pop = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute('data-in', '');
          pop.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    root.current?.querySelectorAll('.gup, .chatw').forEach((el) => pop.observe(el));
    return () => {
      io.disconnect();
      pop.disconnect();
    };
  }, []);

  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = '#0d0205';
    return () => {
      document.body.style.background = prev;
    };
  }, []);

  return (
    <div
      ref={root}
      className="ff kosh-intro"
      style={{ boxSizing: 'border-box', padding: 12, color: '#f7f7f5', fontSize: 15, fontFeatureSettings: "'tnum' 1", minHeight: '100vh' }}
    >
      <RefractFilter />
      <Hero cta={cta} ctaLabel={ctaLabel} />
      <PayWays />
      <Ticker />
      <CashScene />
      <Assembled />
      <Assistant />
      <Goals cta={cta} />
      <Close cta={cta} ctaLabel={ctaLabel} />
    </div>
  );
}
