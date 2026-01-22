/**
 * Button Component
 */

import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
  href?: string;
  className?: string;
}

export default function Button({
  children,
  variant = 'primary',
  onClick,
  href,
  className = '',
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center transition-colors';
  
  const baseStyle = {
    padding: 'var(--token-brand-spacing-10)',
    borderRadius: 'var(--radius-base)',
    fontFamily: 'var(--font-instrument-sans), sans-serif',
    fontSize: 'var(--font-size-lg)',
    fontWeight: 'var(--font-weight-regular)',
    lineHeight: 'var(--line-height-normal)',
    letterSpacing: 'var(--letter-spacing-normal)',
  };

  const variantStyles = {
    primary: {
      backgroundColor: 'var(--token-mapped-button-bg-default)',
      color: 'var(--token-mapped-button-text-default)',
    },
    secondary: {
      backgroundColor: 'transparent',
      color: 'var(--token-mapped-button-text-default)',
      textDecoration: 'underline',
    },
  };

  const hoverStyles = variant === 'primary' 
    ? 'hover:[background-color:var(--token-mapped-button-bg-hover)] hover:[color:var(--token-mapped-button-text-hover)]'
    : '';

  const classes = `${baseClasses} ${hoverStyles} ${className}`;
  const combinedStyle = { ...baseStyle, ...variantStyles[variant] };

  if (href) {
    return (
      <a href={href} className={classes} style={combinedStyle}>
        {children}
      </a>
    );
  }

  return (
    <button onClick={onClick} className={classes} style={combinedStyle}>
      {children}
    </button>
  );
}
