import React, { memo, useMemo, useCallback, useEffect, useState } from 'react';
import styles from './AnimatedLine.module.css';

const AnimatedLine = memo(({ 
  className = '', 
  width = '100px', 
  height = '2px', 
  color = 'rgba(255, 255, 255, 0.6)',
  backgroundColor = 'rgba(255, 255, 255, 0.1)',
  animationDuration = '2s',
  variant = 'default',
  direction = 'left-to-right',
  glow = false,
  pulse = false,
  paused = false,
  gradient = true,
  borderRadius = '2px',
  ...props 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [animationCount, setAnimationCount] = useState(0);

  // Memoize CSS custom properties
  const customProperties = useMemo(() => ({
    '--line-color': color,
    '--background-color': backgroundColor,
    '--animation-duration': animationDuration,
    '--border-radius': borderRadius,
    '--direction': direction === 'right-to-left' ? 'reverse' : 'normal'
  }), [color, backgroundColor, animationDuration, borderRadius, direction]);

  // Memoize container styles
  const containerStyles = useMemo(() => ({
    width,
    height,
    ...customProperties
  }), [width, height, customProperties]);

  // Memoize CSS classes
  const cssClasses = useMemo(() => {
    const classes = [styles.animatedLine];
    
    // Variant classes
    if (variant === 'fast') classes.push(styles.fast);
    else if (variant === 'slow') classes.push(styles.slow);
    else if (variant === 'smooth') classes.push(styles.smooth);
    else if (variant === 'sharp') classes.push(styles.sharp);
    
    // Effect classes
    if (glow) classes.push(styles.glow);
    if (pulse) classes.push(styles.pulse);
    if (paused) classes.push(styles.paused);
    if (!gradient) classes.push(styles.solid);
    
    // Direction classes
    if (direction === 'right-to-left') classes.push(styles.reverse);
    else if (direction === 'bidirectional') classes.push(styles.bidirectional);
    
    if (className) classes.push(className);
    
    return classes.join(' ');
  }, [variant, glow, pulse, paused, gradient, direction, className]);

  // Handle animation events
  const handleAnimationStart = useCallback(() => {
    setIsVisible(true);
    
    if (import.meta.env.MODE === 'development') {
      console.log('🚀 AnimatedLine animation started');
    }
  }, []);

  const handleAnimationIteration = useCallback(() => {
    setAnimationCount(prev => prev + 1);
    
    if (import.meta.env.MODE === 'development') {
      console.log(`🔄 AnimatedLine animation iteration: ${animationCount + 1}`);
    }
  }, [animationCount]);

  const handleAnimationEnd = useCallback(() => {
    setIsVisible(false);
    
    if (import.meta.env.MODE === 'development') {
      console.log('⏹️ AnimatedLine animation ended');
    }
  }, []);

  // Development logging
  useEffect(() => {
    if (import.meta.env.MODE === 'development' && window.__SAVI_DEV__) {
      window.__SAVI_DEV__.logRender('AnimatedLine');
    }
  });

  return (
    <div 
      className={cssClasses}
      style={containerStyles}
      role="progressbar"
      aria-label="Animated loading line"
      aria-hidden="true"
      onAnimationStart={handleAnimationStart}
      onAnimationIteration={handleAnimationIteration}
      onAnimationEnd={handleAnimationEnd}
      {...props}
    >
      <div 
        className={styles.animatedLineInner}
        style={{
          background: gradient 
            ? `linear-gradient(90deg, transparent 0%, var(--line-color) 50%, transparent 100%)`
            : 'var(--line-color)'
        }}
      />
      
      {/* Additional effects */}
      {glow && (
        <div className={styles.glowEffect} aria-hidden="true" />
      )}
      
      {pulse && (
        <div className={styles.pulseEffect} aria-hidden="true" />
      )}
    </div>
  );
});

AnimatedLine.displayName = 'AnimatedLine';

export default AnimatedLine;
