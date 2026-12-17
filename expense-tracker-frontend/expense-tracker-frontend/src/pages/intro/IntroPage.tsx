import { useEffect } from 'react';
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

  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = '#0d0205';
    return () => {
      document.body.style.background = prev;
    };
  }, []);

  return (
    <div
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
