/**
 * MultiSelectDropdown component for selecting multiple options (up to maxSelections)
 */

'use client';

import { useState, useRef, useEffect } from 'react';

interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectDropdownProps {
  label?: string;
  description: string;
  placeholder: string;
  options: MultiSelectOption[];
  value: string[];
  onChange: (values: string[]) => void;
  maxSelections?: number;
  className?: string;
}

export default function MultiSelectDropdown({ 
  label, 
  description, 
  placeholder, 
  options, 
  value, 
  onChange, 
  maxSelections = 2,
  className = '' 
}: MultiSelectDropdownProps) {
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

  const selectedOptions = options.filter(opt => value.includes(opt.value));
  const displayText = selectedOptions.length > 0 
    ? selectedOptions.map(opt => opt.label).join(', ')
    : placeholder;

  const handleToggleOption = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter(v => v !== optionValue));
    } else {
      if (value.length < maxSelections) {
        onChange([...value, optionValue]);
      }
    }
  };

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
              color: value.length > 0 ? 'var(--color-text-primary)' : 'var(--color-text-secondary, #666)',
            }}
          >
            {displayText}
          </p>
        </div>
        
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-black rounded-[24px] shadow-lg z-50 max-h-[300px] overflow-y-auto">
            {options.map((option) => {
              const isSelected = value.includes(option.value);
              const isDisabled = !isSelected && value.length >= maxSelections;
              
              return (
                <div
                  key={option.value}
                  className={`px-[14px] py-[10px] cursor-pointer transition-colors first:rounded-t-[24px] last:rounded-b-[24px] ${
                    isDisabled 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:bg-black/5'
                  }`}
                  onClick={() => !isDisabled && handleToggleOption(option.value)}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 border border-black rounded flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-black' : ''
                    }`}>
                      {isSelected && (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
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
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
