import React, { memo, useMemo, useCallback, useEffect } from 'react';
import styles from './ShinyText.module.css';

const ShinyText = memo(({ 
  text, 
  disabled = false, 
  speed = 5, 
  className = '',
  direction = 'right',
  intensity = 'normal',
  glow = false,
  pauseOnHover = false,
  color = '#b5b5b5a4',
  shimmerColor = 'rgba(255, 255, 255, 0.8)',
  ...props 
}) => {
  // Memoize animation duration
  const animationDuration = useMemo(() => `${speed}s`, [speed]);

  // Memoize CSS custom properties
  const customProperties = useMemo(() => ({
    '--animation-duration': animationDuration,
    '--text-color': color,
    '--shimmer-color': shimmerColor,
    '--direction': direction === 'left' ? 'reverse' : 'normal'
  }), [animationDuration, color, shimmerColor, direction]);

  // Memoize CSS classes
  const cssClasses = useMemo(() => {
    const classes = [styles.shinyText];
    
    if (disabled) classes.push(styles.disabled);
    if (glow) classes.push(styles.glow);
    if (pauseOnHover) classes.push(styles.pauseOnHover);
    
    // Intensity variants
    if (intensity === 'subtle') classes.push(styles.subtle);
    else if (intensity === 'strong') classes.push(styles.strong);
    else if (intensity === 'extreme') classes.push(styles.extreme);
    
    if (className) classes.push(className);
    
    return classes.join(' ');
  }, [disabled, glow, pauseOnHover, intensity, className]);

  // Handle animation events for debugging
  const handleAnimationStart = useCallback(() => {
    if (import.meta.env.MODE === 'development') {
      console.log(`✨ ShinyText animation started: "${text.substring(0, 20)}..."`);
    }
  }, [text]);

  const handleAnimationIteration = useCallback(() => {
    if (import.meta.env.MODE === 'development') {
      console.log(`🔄 ShinyText animation iteration: "${text.substring(0, 20)}..."`);
    }
  }, [text]);

  // Development logging
  useEffect(() => {
    if (import.meta.env.MODE === 'development' && window.__SAVI_DEV__) {
      window.__SAVI_DEV__.logRender('ShinyText');
    }
  });

  return (
    <span
      className={cssClasses}
      style={customProperties}
      onAnimationStart={handleAnimationStart}
      onAnimationIteration={handleAnimationIteration}
      {...props}
    >
      {text}
    </span>
  );
});

ShinyText.displayName = 'ShinyText';

export default ShinyText;
