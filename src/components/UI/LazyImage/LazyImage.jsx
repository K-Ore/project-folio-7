import React, { useState, useRef, useEffect, memo, useCallback } from 'react';
import styles from './LazyImage.module.css';

const LazyImage = memo(({ 
  src, 
  alt, 
  className = '', 
  placeholder = null,
  loading = 'lazy',
  priority = false,
  onLoad = () => {},
  onError,
  threshold = 0.1,
  rootMargin = '50px',
  ...props 
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority || loading === 'eager');
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef(null);

  // Memoized intersection observer setup
  useEffect(() => {
    // If priority or eager loading, skip intersection observer
    if (priority || loading === 'eager') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        threshold,
        rootMargin
      }
    );

    const currentRef = imgRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [threshold, rootMargin, priority, loading]);

  // Optimized load handler
  const handleLoad = useCallback(() => {
    setIsLoaded(true);
    setHasError(false);
    onLoad();
    
    // Development logging
    if (import.meta.env.MODE === 'development') {
      console.log(`🖼️ Image loaded: ${alt || src}`);
    }
  }, [onLoad, alt, src]);

  // Error handler
  const handleError = useCallback(() => {
    setHasError(true);
    setIsLoaded(false);
    onError?.();
    
    // Development logging
    if (import.meta.env.MODE === 'development') {
      console.warn(`❌ Image failed to load: ${src}`);
    }
  }, [onError, src]);

  // Development logging
  useEffect(() => {
    if (import.meta.env.MODE === 'development' && window.__SAVI_DEV__) {
      window.__SAVI_DEV__.logRender('LazyImage');
    }
  });

  return (
    <div 
      ref={imgRef} 
      className={`${styles.lazyImageContainer} ${className}`} 
      {...props}
    >
      {/* Show placeholder while not loaded and no error */}
      {!isLoaded && !hasError && placeholder && (
        <div className={styles.lazyImagePlaceholder}>
          {placeholder}
        </div>
      )}

      {/* Show image when in view */}
      {isInView && !hasError && (
        <img
          src={src}
          alt={alt}
          className={`${styles.lazyImage} ${isLoaded ? styles.loaded : styles.loading}`}
          onLoad={handleLoad}
          onError={handleError}
          loading={loading}
          decoding="async"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      )}

      {/* Error state */}
      {hasError && (
        <div className={styles.errorState}>
          <div className={styles.errorIcon}>⚠️</div>
          <span className={styles.errorText}>Failed to load image</span>
        </div>
      )}
    </div>
  );
});

LazyImage.displayName = 'LazyImage';

export default LazyImage;
