import { useEffect, useRef } from 'react';

export default function OrbPulse() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // CSS animation handled via inline styles
  }, []);

  return (
    <div ref={containerRef} className="relative flex items-center justify-center" style={{ width: 100, height: 100 }}>
      {/* Central solid circle */}
      <div
        className="absolute rounded-full"
        style={{
          width: 24,
          height: 24,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 0 20px rgba(255, 255, 255, 0.3)',
          zIndex: 2,
        }}
      />
      {/* Ring 1 */}
      <svg
        className="absolute"
        style={{ width: 100, height: 100, animation: 'orbPulse 2s ease-out infinite' }}
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1"
        />
      </svg>
      {/* Ring 2 */}
      <svg
        className="absolute"
        style={{ width: 100, height: 100, animation: 'orbPulse 2s ease-out infinite 0.5s' }}
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1"
        />
      </svg>
      {/* Ring 3 */}
      <svg
        className="absolute"
        style={{ width: 100, height: 100, animation: 'orbPulse 2s ease-out infinite 1.0s' }}
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1"
        />
      </svg>
      <style>{`
        @keyframes orbPulse {
          0% {
            transform: scale(1);
            opacity: 0.6;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
