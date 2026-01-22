/**
 * Dropdown component for single-select dropdowns
 */

'use client';

import { useState, useRef, useEffect } from 'react';

interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  label?: string;
  description: string;
  placeholder: string;
  options: DropdownOption[];
  value?: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function Dropdown({ 
  label, 
  description, 
  placeholder, 
  options, 
  value, 
  onChange, 
  className = '' 
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;

  return (
    <div className={`flex flex-col gap-4 relative ${className}`} ref={dropdownRef}>
      {(label || description) && (
        <div className="flex flex-col gap-1.5">
          {label && (
            <p 
              style={{ 
                fontFamily: 'var(--font-instrument-sans), sans-serif',
                fontSize: 'var(--font-size-lg)',
                fontWeight: 'var(--font-weight-regular)',
                color: 'var(--color-text-primary)',
              }}
            >
              {label}
            </p>
          )}
          <p 
            style={{ 
              fontFamily: 'var(--font-instrument-sans), sans-serif',
              fontSize: 'var(--font-size-xs)',
              fontWeight: 'var(--font-weight-regular)',
              color: 'var(--color-text-primary)',
            }}
          >
            {description}
          </p>
        </div>
      )}
      <div className="relative">
        <div 
          className="flex items-center gap-2 px-[14px] py-[10px] border border-black rounded-full cursor-pointer hover:bg-black/5 transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="w-[10px] h-[14px] flex items-center justify-center shrink-0">
            <svg 
              width="10" 
              height="14" 
              viewBox="0 0 10 14" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
              className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
            >
              <path d="M5 11L1 7L9 7L5 11Z" fill="black"/>
            </svg>
          </div>
          <p 
            className="flex-1"
            style={{ 
              fontFamily: 'var(--font-instrument-sans), sans-serif',
              fontSize: 'var(--font-size-lg)',
              fontWeight: 'var(--font-weight-regular)',
              color: value ? 'var(--color-text-primary)' : 'var(--color-text-secondary, #666)',
            }}
          >
            {displayText}
          </p>
        </div>
        
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-black rounded-[24px] shadow-lg z-50 max-h-[300px] overflow-y-auto">
            {options.map((option) => (
              <div
                key={option.value}
                className="px-[14px] py-[10px] cursor-pointer hover:bg-black/5 transition-colors first:rounded-t-[24px] last:rounded-b-[24px]"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                <p 
                  style={{ 
                    fontFamily: 'var(--font-instrument-sans), sans-serif',
                    fontSize: 'var(--font-size-lg)',
                    fontWeight: 'var(--font-weight-regular)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {option.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
