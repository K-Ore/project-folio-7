import React, { useEffect, useRef, memo, useMemo, useCallback, forwardRef } from 'react';
import styles from './GlassCard.module.css';

const GlassCard = memo(forwardRef(({ 
  children, 
  className = '', 
  variant = 'default',
  hover = true,
  glow = false,
  interactive = false,
  padding = 'default',
  borderRadius = 'default',
  backdrop = 'default',
  shadow = 'default',
  onClick,
  onMouseEnter,
  onMouseLeave,
  style = {},
  ...props 
}, ref) => {
  const cardRef = useRef(null);
  const internalRef = ref || cardRef;

  // Memoize variant classes
  const variantClasses = useMemo(() => {
    const variants = {
      default: styles.glassCardDefault,
      primary: styles.glassCardPrimary,
      secondary: styles.glassCardSecondary,
      accent: styles.glassCardAccent,
      minimal: styles.glassCardMinimal,
      bold: styles.glassCardBold
    };
    return variants[variant] || variants.default;
  }, [variant]);

  // Memoize padding classes
  const paddingClasses = useMemo(() => {
    const paddings = {
      none: styles.paddingNone,
      small: styles.paddingSmall,
      default: styles.paddingDefault,
      large: styles.paddingLarge,
      xlarge: styles.paddingXLarge
    };
    return paddings[padding] || paddings.default;
  }, [padding]);

  // Memoize border radius classes
  const borderRadiusClasses = useMemo(() => {
    const radii = {
      none: styles.radiusNone,
      small: styles.radiusSmall,
      default: styles.radiusDefault,
      large: styles.radiusLarge,
      xlarge: styles.radiusXLarge,
      full: styles.radiusFull
    };
    return radii[borderRadius] || radii.default;
  }, [borderRadius]);

  // Memoize backdrop classes
  const backdropClasses = useMemo(() => {
    const backdrops = {
      light: styles.backdropLight,
      default: styles.backdropDefault,
      dark: styles.backdropDark,
      heavy: styles.backdropHeavy
    };
    return backdrops[backdrop] || backdrops.default;
  }, [backdrop]);

  // Memoize shadow classes
  const shadowClasses = useMemo(() => {
    const shadows = {
      none: styles.shadowNone,
      small: styles.shadowSmall,
      default: styles.shadowDefault,
      large: styles.shadowLarge,
      xlarge: styles.shadowXLarge
    };
    return shadows[shadow] || shadows.default;
  }, [shadow]);

  // Memoize all CSS classes
  const cssClasses = useMemo(() => {
    const classes = [
      styles.glassCard,
      variantClasses,
      paddingClasses,
      borderRadiusClasses,
      backdropClasses,
      shadowClasses
    ];

    if (hover) classes.push(styles.glassCardHover);
    if (glow) classes.push(styles.glassCardGlow);
    if (interactive) classes.push(styles.glassCardInteractive);
    if (onClick) classes.push(styles.glassCardClickable);
    if (className) classes.push(className);

    return classes.filter(Boolean).join(' ');
  }, [
    variantClasses,
    paddingClasses,
    borderRadiusClasses,
    backdropClasses,
    shadowClasses,
    hover,
    glow,
    interactive,
    onClick,
    className
  ]);

  // Handle mouse enter with performance optimization
  const handleMouseEnter = useCallback((event) => {
    if (hover && internalRef.current) {
      internalRef.current.style.transform = 'translateY(-2px) scale(1.02)';
    }
    onMouseEnter?.(event);
  }, [hover, onMouseEnter]);

  // Handle mouse leave with performance optimization
  const handleMouseLeave = useCallback((event) => {
    if (hover && internalRef.current) {
      internalRef.current.style.transform = 'translateY(0) scale(1)';
    }
    onMouseLeave?.(event);
  }, [hover, onMouseLeave]);

  // Fade in effect on mount
  useEffect(() => {
    if (internalRef.current) {
      // Set initial opacity for smooth entrance
      internalRef.current.style.opacity = '0.999';
      
      const timeoutId = setTimeout(() => {
        if (internalRef.current) {
          internalRef.current.style.opacity = '1';
        }
      }, 10);

      return () => clearTimeout(timeoutId);
    }
  }, []);

  // Development mode logging
  useEffect(() => {
    if (import.meta.env.MODE === 'development' && window.__SAVI_DEV__) {
      window.__SAVI_DEV__.logRender('GlassCard');
    }
  });

  return (
    <div 
      ref={internalRef}
      className={cssClasses}
      style={style}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e);
        }
      } : undefined}
      {...props}
    >
      <div className={styles.glassCardContent}>
        {children}
      </div>
      
      {/* Glow effect overlay */}
      {glow && (
        <div className={styles.glowEffect} aria-hidden="true" />
      )}
      
      {/* Interactive ripple effect */}
      {interactive && (
        <div className={styles.rippleEffect} aria-hidden="true" />
      )}
    </div>
  );
}));

GlassCard.displayName = 'GlassCard';

export default GlassCard;
