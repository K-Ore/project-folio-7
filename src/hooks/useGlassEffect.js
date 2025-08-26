import { useMemo, useCallback, useRef, useEffect, useState } from 'react';

/**
 * Custom hook for managing glass morphism effects
 * Provides optimized glass surface properties and animations
 * @param {Object} options - Glass effect configuration
 * @returns {Object} Glass effect utilities and styles
 */
export const useGlassEffect = ({
  blur = 12,
  brightness = 55,
  opacity = 0.92,
  saturation = 1.2,
  backgroundOpacity = 0.08,
  borderOpacity = 0.2,
  shadowIntensity = 0.15,
  animated = false,
  animationDuration = 3000,
  responsive = true
} = {}) => {
  const [isSupported, setIsSupported] = useState(true);
  const [devicePixelRatio, setDevicePixelRatio] = useState(
    typeof window !== 'undefined' ? window.devicePixelRatio : 1
  );
  const animationFrameRef = useRef();

  // Check backdrop-filter support
  useEffect(() => {
    const checkSupport = () => {
      if (typeof window === 'undefined') return false;
      
      const testElement = document.createElement('div');
      testElement.style.backdropFilter = 'blur(1px)';
      const isBackdropSupported = testElement.style.backdropFilter === 'blur(1px)';
      
      // Check for Safari/Firefox which have limited support
      const isWebkit = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
      const isFirefox = /Firefox/.test(navigator.userAgent);
      
      return isBackdropSupported && !isWebkit && !isFirefox;
    };
    
    setIsSupported(checkSupport());
  }, []);

  // Monitor device pixel ratio changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const updatePixelRatio = () => {
      setDevicePixelRatio(window.devicePixelRatio);
    };
    
    window.addEventListener('resize', updatePixelRatio);
    return () => window.removeEventListener('resize', updatePixelRatio);
  }, []);

  // Adjust values based on device capabilities
  const adjustedValues = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const isHighDPI = devicePixelRatio > 1.5;
    
    // Reduce intensity on mobile/low-end devices for performance
    const performanceMultiplier = isMobile ? 0.8 : 1;
    const dpiMultiplier = isHighDPI ? 0.9 : 1;
    const finalMultiplier = performanceMultiplier * dpiMultiplier;
    
    return {
      blur: Math.max(4, blur * finalMultiplier),
      brightness: Math.min(100, brightness * finalMultiplier),
      opacity: Math.min(1, opacity),
      saturation: Math.max(1, saturation * finalMultiplier),
      backgroundOpacity: Math.max(0.02, backgroundOpacity * finalMultiplier),
      borderOpacity: Math.max(0.1, borderOpacity * finalMultiplier),
      shadowIntensity: Math.max(0.05, shadowIntensity * finalMultiplier)
    };
  }, [blur, brightness, opacity, saturation, backgroundOpacity, borderOpacity, shadowIntensity, devicePixelRatio]);

  // Generate optimized CSS properties
  const glassStyles = useMemo(() => {
    const {
      blur: adjBlur,
      brightness: adjBrightness,
      opacity: adjOpacity,
      saturation: adjSaturation,
      backgroundOpacity: adjBgOpacity,
      borderOpacity: adjBorderOpacity,
      shadowIntensity: adjShadowIntensity
    } = adjustedValues;

    const baseStyles = {
      position: 'relative',
      overflow: 'hidden',
      isolation: 'isolate',
    };

    if (isSupported) {
      return {
        ...baseStyles,
        background: `rgba(255, 255, 255, ${adjBgOpacity})`,
        backdropFilter: `blur(${adjBlur}px) saturate(${adjSaturation}) brightness(${adjBrightness}%)`,
        WebkitBackdropFilter: `blur(${adjBlur}px) saturate(${adjSaturation}) brightness(${adjBrightness}%)`,
        border: `1px solid rgba(255, 255, 255, ${adjBorderOpacity})`,
        boxShadow: `
          0 8px 32px rgba(31, 38, 135, ${adjShadowIntensity}),
          inset 0 1px 0 rgba(255, 255, 255, ${adjBorderOpacity * 1.5})
        `,
        willChange: animated ? 'backdrop-filter, opacity, transform' : 'auto'
      };
    }

    // Fallback styles for unsupported browsers
    return {
      ...baseStyles,
      background: `rgba(255, 255, 255, ${Math.min(0.3, adjBgOpacity * 3)})`,
      border: `1px solid rgba(255, 255, 255, ${adjBorderOpacity})`,
      boxShadow: `
        0 8px 32px rgba(31, 38, 135, ${adjShadowIntensity}),
        inset 0 1px 0 rgba(255, 255, 255, ${adjBorderOpacity})
      `,
      '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        background: `rgba(255, 255, 255, ${adjBgOpacity})`,
        zIndex: -1,
        borderRadius: 'inherit'
      }
    };
  }, [adjustedValues, isSupported, animated]);

  // Dark theme variants
  const darkGlassStyles = useMemo(() => {
    const {
      blur: adjBlur,
      brightness: adjBrightness,
      saturation: adjSaturation,
      backgroundOpacity: adjBgOpacity,
      borderOpacity: adjBorderOpacity,
      shadowIntensity: adjShadowIntensity
    } = adjustedValues;

    if (isSupported) {
      return {
        ...glassStyles,
        background: `rgba(255, 255, 255, ${adjBgOpacity * 0.8})`,
        backdropFilter: `blur(${adjBlur}px) saturate(${adjSaturation}) brightness(${adjBrightness * 1.1}%)`,
        WebkitBackdropFilter: `blur(${adjBlur}px) saturate(${adjSaturation}) brightness(${adjBrightness * 1.1}%)`,
        border: `1px solid rgba(255, 255, 255, ${adjBorderOpacity * 0.8})`,
        boxShadow: `
          0 8px 32px rgba(0, 0, 0, ${adjShadowIntensity * 1.2}),
          inset 0 1px 0 rgba(255, 255, 255, ${adjBorderOpacity})
        `
      };
    }

    return {
      ...glassStyles,
      background: `rgba(0, 0, 0, ${Math.min(0.4, adjBgOpacity * 4)})`,
      border: `1px solid rgba(255, 255, 255, ${adjBorderOpacity * 0.8})`
    };
  }, [adjustedValues, isSupported, glassStyles]);

  // Animation utilities
  const animateGlass = useCallback((element, options = {}) => {
    if (!element || !animated || !isSupported) return;

    const {
      duration = animationDuration,
      easing = 'ease-in-out',
      direction = 'normal',
      iterations = 'infinite'
    } = options;

    const keyframes = [
      { 
        backdropFilter: `blur(${adjustedValues.blur * 0.8}px) saturate(${adjustedValues.saturation * 0.9})`,
        opacity: adjustedValues.opacity * 0.9 
      },
      { 
        backdropFilter: `blur(${adjustedValues.blur * 1.2}px) saturate(${adjustedValues.saturation * 1.1})`,
        opacity: adjustedValues.opacity 
      }
    ];

    const animation = element.animate(keyframes, {
      duration,
      easing,
      direction,
      iterations
    });

    return () => animation.cancel();
  }, [animated, animationDuration, isSupported, adjustedValues]);

  // Hover effect utilities
  const hoverGlassStyles = useMemo(() => {
    if (!isSupported) return {};

    const { blur: adjBlur, saturation: adjSaturation, backgroundOpacity: adjBgOpacity } = adjustedValues;

    return {
      transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      '&:hover': {
        backdropFilter: `blur(${adjBlur * 1.2}px) saturate(${adjSaturation * 1.1})`,
        background: `rgba(255, 255, 255, ${adjBgOpacity * 1.3})`,
        transform: 'translateY(-2px) scale(1.01)',
        boxShadow: `
          0 12px 40px rgba(31, 38, 135, ${adjustedValues.shadowIntensity * 1.3}),
          inset 0 1px 0 rgba(255, 255, 255, ${adjustedValues.borderOpacity * 1.5})
        `
      }
    };
  }, [isSupported, adjustedValues]);

  // Responsive glass variants
  const responsiveGlassStyles = useMemo(() => {
    if (!responsive) return glassStyles;

    return {
      ...glassStyles,
      '@media (max-width: 768px)': {
        backdropFilter: `blur(${adjustedValues.blur * 0.8}px) saturate(${adjustedValues.saturation * 0.9})`,
        WebkitBackdropFilter: `blur(${adjustedValues.blur * 0.8}px) saturate(${adjustedValues.saturation * 0.9})`
      },
      '@media (max-width: 480px)': {
        backdropFilter: `blur(${adjustedValues.blur * 0.6}px) saturate(${adjustedValues.saturation * 0.8})`,
        WebkitBackdropFilter: `blur(${adjustedValues.blur * 0.6}px) saturate(${adjustedValues.saturation * 0.8})`
      }
    };
  }, [responsive, glassStyles, adjustedValues]);

  // CSS variables for dynamic updates
  const cssVariables = useMemo(() => ({
    '--glass-blur': `${adjustedValues.blur}px`,
    '--glass-brightness': `${adjustedValues.brightness}%`,
    '--glass-opacity': adjustedValues.opacity,
    '--glass-saturation': adjustedValues.saturation,
    '--glass-bg-opacity': adjustedValues.backgroundOpacity,
    '--glass-border-opacity': adjustedValues.borderOpacity,
    '--glass-shadow-intensity': adjustedValues.shadowIntensity
  }), [adjustedValues]);

  // Development logging
  useEffect(() => {
    if (import.meta.env.MODE === 'development') {
      console.log('🔍 Glass Effect Hook:', {
        supported: isSupported,
        devicePixelRatio,
        adjustedValues
      });
      
      if (window.__SAVI_DEV__) {
        window.__SAVI_DEV__.logRender('useGlassEffect');
      }
    }
  }, [isSupported, devicePixelRatio, adjustedValues]);

  return {
    glassStyles,
    darkGlassStyles,
    hoverGlassStyles,
    responsiveGlassStyles,
    cssVariables,
    isSupported,
    adjustedValues,
    animateGlass,
    devicePixelRatio
  };
};

export default useGlassEffect;
