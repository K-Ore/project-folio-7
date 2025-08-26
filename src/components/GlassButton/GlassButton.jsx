import React, { memo, useEffect, useRef, useId } from 'react';

const GlassButton = memo(({ 
  children, 
  onClick, 
  disabled = false,
  className = '',
  size = 'medium',
  style = {},
  ...props 
}) => {
  const uniqueId = useId().replace(/:/g, '-');
  const filterId = `glass-filter-${uniqueId}`;
  const containerRef = useRef(null);
  const feImageRef = useRef(null);

  const generateDisplacementMap = () => {
    const rect = containerRef.current?.getBoundingClientRect();
    const actualWidth = rect?.width || 200;
    const actualHeight = rect?.height || 60;
    
    const svgContent = `
      <svg viewBox="0 0 ${actualWidth} ${actualHeight}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="redGrad" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="red"/>
          </linearGradient>
          <linearGradient id="blueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="blue"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" fill="black"/>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="25" fill="url(#redGrad)"/>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="25" fill="url(#blueGrad)" style="mix-blend-mode: difference"/>
        <rect x="4" y="4" width="${actualWidth - 8}" height="${actualHeight - 8}" rx="25" fill="hsl(0 0% 55% / 0.92)" style="filter:blur(12px)"/>
      </svg>
    `;
    
    return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
  };

  const updateMap = () => {
    if (feImageRef.current) {
      feImageRef.current.setAttribute("href", generateDisplacementMap());
    }
  };

  useEffect(() => {
    setTimeout(updateMap, 0);
    
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver(() => setTimeout(updateMap, 0));
    resizeObserver.observe(containerRef.current);
    
    return () => resizeObserver.disconnect();
  }, []);

  const sizeStyles = {
    small: { padding: '0.5rem 1rem', fontSize: '0.9rem', borderRadius: '20px' },
    medium: { padding: '0.8rem 1.5rem', fontSize: '1rem', borderRadius: '25px' },
    large: { padding: '1rem 2rem', fontSize: '1.1rem', borderRadius: '30px' }
  };

  const buttonStyle = {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(12px) saturate(1.2) brightness(1.1)',
    WebkitBackdropFilter: 'blur(12px) saturate(1.2) brightness(1.1)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'rgba(255, 255, 255, 0.9)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: 600,
    textAlign: 'center',
    transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    willChange: 'transform',
    transform: 'translateZ(0)',
    backfaceVisibility: 'hidden',
    overflow: 'hidden',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    boxShadow: `
      inset 0 1px 0 0 rgba(255, 255, 255, 0.2),
      inset 0 -1px 0 0 rgba(255, 255, 255, 0.1),
      0 4px 16px rgba(17, 17, 26, 0.1),
      0 8px 24px rgba(17, 17, 26, 0.1)
    `,
    opacity: disabled ? 0.5 : 1,
    ...sizeStyles[size],
    ...style
  };

  const shimmerStyle = {
    background: `linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.9) 0%,
      rgba(255, 255, 255, 0.5) 25%,
      rgba(255, 255, 255, 1) 50%,
      rgba(255, 255, 255, 0.5) 75%,
      rgba(255, 255, 255, 0.9) 100%
    )`,
    backgroundSize: '200% 100%',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'subtleShine 4s ease-in-out infinite'
  };

  const handleMouseEnter = (e) => {
    if (!disabled) {
      e.target.style.transform = 'translateY(-2px) scale(1.02) translateZ(0)';
      e.target.style.boxShadow = `
        inset 0 1px 0 0 rgba(255, 255, 255, 0.3),
        inset 0 -1px 0 0 rgba(255, 255, 255, 0.2),
        0 8px 32px rgba(17, 17, 26, 0.15),
        0 16px 48px rgba(17, 17, 26, 0.1)
      `;
    }
  };

  const handleMouseLeave = (e) => {
    if (!disabled) {
      e.target.style.transform = 'translateZ(0)';
      e.target.style.boxShadow = buttonStyle.boxShadow;
    }
  };

  const handleMouseDown = (e) => {
    if (!disabled) {
      e.target.style.transform = 'translateY(0) scale(0.98) translateZ(0)';
    }
  };

  const handleMouseUp = (e) => {
    if (!disabled) {
      e.target.style.transform = 'translateY(-2px) scale(1.02) translateZ(0)';
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes subtleShine {
            0%, 100% { background-position: -100% 0; }
            50% { background-position: 200% 0; }
          }
          
          @supports not (-webkit-background-clip: text) {
            .shimmer-fallback {
              color: rgba(255, 255, 255, 0.9) !important;
              -webkit-text-fill-color: initial !important;
              background: none !important;
              animation: none !important;
            }
          }
          
          @media (prefers-reduced-motion: reduce) {
            .glass-button {
              transition-duration: 0.2s !important;
            }
            .shimmer-reduced-motion {
              animation: none !important;
            }
          }
        `}
      </style>
      
      <button
        ref={containerRef}
        className={`glass-button ${className}`}
        style={buttonStyle}
        onClick={disabled ? undefined : onClick}
        disabled={disabled}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        {...props}
      >
        <svg 
          style={{
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            position: 'absolute',
            inset: 0,
            opacity: 0,
            zIndex: -1
          }} 
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id={filterId} colorInterpolationFilters="sRGB">
              <feImage ref={feImageRef} result="map" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale="-130" />
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>
        </svg>
        
        <span 
          className="shimmer-fallback shimmer-reduced-motion"
          style={shimmerStyle}
        >
          {children}
        </span>
      </button>
    </>
  );
});

GlassButton.displayName = 'GlassButton';

export default GlassButton;
