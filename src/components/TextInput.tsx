/**
 * TextInput component for text input fields
 */

'use client';

interface TextInputProps {
  label?: string;
  description: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function TextInput({ 
  label, 
  description, 
  placeholder, 
  value,
  onChange,
  className = '' 
}: TextInputProps) {
  return (
    <div className={`flex flex-col gap-4 ${className}`}>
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
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-[14px] py-[10px] border border-black rounded-full focus:outline-none focus:ring-2 focus:ring-black/20 transition-colors"
        style={{ 
          fontFamily: 'var(--font-instrument-sans), sans-serif',
          fontSize: 'var(--font-size-lg)',
          fontWeight: 'var(--font-weight-regular)',
          color: value ? 'var(--color-text-primary)' : 'var(--color-text-secondary, #666)',
        }}
      />
    </div>
  );
}
