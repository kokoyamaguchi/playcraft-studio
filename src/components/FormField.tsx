/**
 * Form Field component for selections
 */

interface FormFieldProps {
  label: string;
  description: string;
  placeholder: string;
  className?: string;
}

export default function FormField({ label, description, placeholder, className = '' }: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <div className="flex flex-col gap-1.5">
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
      <div 
        className="flex items-center gap-2 px-[14px] py-[10px] border border-black rounded-full cursor-pointer hover:bg-black/5 transition-colors"
      >
        <div className="w-[10px] h-[14px] flex items-center justify-center shrink-0">
          <svg width="10" height="14" viewBox="0 0 10 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 11L1 7L9 7L5 11Z" fill="black"/>
          </svg>
        </div>
        <p 
          style={{ 
            fontFamily: 'var(--font-instrument-sans), sans-serif',
            fontSize: 'var(--font-size-lg)',
            fontWeight: 'var(--font-weight-regular)',
            color: 'var(--color-text-primary)',
          }}
        >
          {placeholder}
        </p>
      </div>
    </div>
  );
}
