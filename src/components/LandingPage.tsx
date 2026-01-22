/**
 * Landing Page component assembly
 */

import Navigation from './Navigation';
import Hero from './Hero';
import BackgroundDecorations from './BackgroundDecorations';

export default function LandingPage() {
  return (
    <div 
      className="relative min-h-screen"
      style={{ backgroundColor: 'var(--token-alias-color-background-base)' }}
    >
      <Navigation />
      <main className="relative z-10">
        <Hero />
      </main>
      <BackgroundDecorations />
    </div>
  );
}
