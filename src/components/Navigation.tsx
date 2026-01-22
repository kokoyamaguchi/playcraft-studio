/**
 * Navigation Component
 */

import Logo from './Logo';
import Link from 'next/link';

interface NavigationProps {
  className?: string;
}

export default function Navigation({ className = '' }: NavigationProps) {
  return (
    <header 
      className={`border-b ${className}`}
      style={{ 
        backgroundColor: 'var(--token-mapped-navigation-bg)',
        borderColor: 'var(--token-mapped-navigation-border)',
        paddingLeft: 'var(--token-brand-spacing-82)',
        paddingRight: 'var(--token-brand-spacing-82)',
        paddingTop: 'var(--token-brand-spacing-16)',
        paddingBottom: 'var(--token-brand-spacing-16)',
        height: '77px',
      }}
    >
      <nav className="flex items-center justify-between h-full">
        <Link href="/">
          <Logo />
        </Link>
        <button
          className="flex flex-col gap-[7px] w-[33px]"
          aria-label="Toggle menu"
        >
          <div className="bg-gray-800 h-[3px] w-full rounded-full" />
          <div className="bg-gray-800 h-[3px] w-full rounded-full" />
          <div className="bg-gray-800 h-[3px] w-full rounded-full" />
        </button>
      </nav>
    </header>
  );
}
