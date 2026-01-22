/**
 * Expansion Card component for Library
 */

import Link from 'next/link';

interface ExpansionCardProps {
  title: string;
  tags: string[];
  description: string;
  className?: string;
  href?: string;
}

export default function ExpansionCard({ title, tags, description, className = '', href = '#' }: ExpansionCardProps) {
  return (
    <Link 
      href={href}
      className={`bg-white p-[10px] rounded-[10px] flex flex-col gap-6 min-w-[280px] hover:shadow-md transition-shadow ${className}`}
    >
      <p 
        style={{ 
          fontFamily: 'var(--font-instrument-serif), serif',
          fontSize: '24px',
          letterSpacing: '1.2px',
          color: 'var(--color-text-primary)',
        }}
      >
        {title}
      </p>
      <div className="flex flex-col gap-[10px]">
        <div className="flex gap-2 flex-wrap">
          {tags.map(tag => (
            <span 
              key={tag}
              className="bg-black/10 px-2 py-1 rounded text-[14px] lowercase"
              style={{ fontFamily: 'var(--font-instrument-sans), sans-serif' }}
            >
              {tag}
            </span>
          ))}
        </div>
        <p 
          style={{ 
            fontFamily: 'var(--font-instrument-sans), sans-serif',
            fontSize: '14px',
            letterSpacing: '0.7px',
            color: 'var(--color-text-primary)',
          }}
        >
          {description}
        </p>
      </div>
    </Link>
  );
}
