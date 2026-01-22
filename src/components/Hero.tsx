/**
 * Hero Section Component
 */

import Button from './Button';

interface HeroProps {
  className?: string;
}

export default function Hero({ className = '' }: HeroProps) {
  return (
    <section 
      className={`relative px-4 ${className}`}
      style={{
        paddingTop: 'var(--token-brand-spacing-82)',
        paddingBottom: 'var(--token-brand-spacing-82)',
      }}
    >
      <div className="max-w-5xl mx-auto text-center space-y-6">
        <h1 
          style={{ 
            fontFamily: 'var(--font-instrument-serif), serif',
            fontSize: 'var(--font-size-3xl)',
            fontWeight: 'var(--font-weight-regular)',
            lineHeight: 'var(--line-height-tight)',
            letterSpacing: 'var(--letter-spacing-normal)',
            color: 'var(--color-text-primary)',
          }}
        >
          <span>Create </span>
          <span className="italic">expansion</span>
          <span> packs for board games</span>
        </h1>
        
        <h2 
          style={{ 
            fontFamily: 'var(--font-instrument-serif), serif',
            fontSize: 'var(--font-size-2xl)',
            fontWeight: 'var(--font-weight-regular)',
            lineHeight: 'var(--line-height-tight)',
            letterSpacing: 'var(--letter-spacing-normal)',
            color: 'var(--color-text-primary)',
          }}
        >
          <span>Add something new to a game you </span>
          <span className="italic">already</span>
          <span> love.</span>
        </h2>
        
        <p 
          className="max-w-4xl mx-auto"
          style={{ 
            fontFamily: 'var(--font-instrument-sans), sans-serif',
            fontSize: 'var(--font-size-xl)',
            fontWeight: 'var(--font-weight-regular)',
            lineHeight: 'var(--line-height-normal)',
            letterSpacing: 'var(--letter-spacing-normal)',
            color: 'var(--color-text-primary)',
          }}
        >
          Design new cards, rules, or twists that fit seamlessly into existing games.
          <br />
          No design experience required.
        </p>
        
        <div className="flex flex-col items-center gap-4 pt-8">
          <Button href="/create" variant="primary">
            Create Expansion Pack →
          </Button>
          <Button href="/how-it-works" variant="secondary">
            How it works
          </Button>
        </div>
      </div>
    </section>
  );
}
