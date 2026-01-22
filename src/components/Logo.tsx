/**
 * Logo Component
 */

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: number;
}

export default function Logo({ className = '', showText = true, size = 52 }: LogoProps) {
  const circleSize = size;
  const squareSize = size * 0.37;
  const rotation = 45;
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <div 
          className="absolute rounded-full"
          style={{
            width: circleSize,
            height: circleSize,
            backgroundColor: 'var(--color-blue-500)',
            bottom: 0,
            right: 0,
          }}
        />
        <div 
          className="absolute"
          style={{
            width: squareSize,
            height: squareSize,
            backgroundColor: 'var(--token-brand-color-yellow-500)',
            bottom: circleSize * 0.25,
            right: circleSize * 0.25,
            transform: `rotate(${rotation}deg)`,
            transformOrigin: 'center',
          }}
        />
      </div>
      {showText && (
        <p 
          className="uppercase relative shrink-0"
          style={{ 
            fontFamily: 'var(--font-dm-sans), sans-serif',
            fontSize: 'var(--font-size-md)',
            fontWeight: 'var(--font-weight-bold)',
            lineHeight: 'var(--line-height-normal)',
            letterSpacing: 'var(--letter-spacing-wide)',
            color: 'var(--color-text-primary)',
          }}
        >
          Playcraft Studio
        </p>
      )}
    </div>
  );
}
