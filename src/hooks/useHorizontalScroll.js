import { useCallback, useEffect, useRef, useState, useMemo } from 'react';

/**
 * Custom hook for horizontal scrolling functionality
 * Provides smooth horizontal navigation with section snapping
 * @param {Object} options - Configuration options
 * @param {number} options.sectionsCount - Number of sections
 * @param {Function} options.onSectionChange - Callback when section changes
 * @param {boolean} options.enableWheelScroll - Enable mouse wheel horizontal scrolling
 * @param {boolean} options.enableTouch - Enable touch/swipe navigation
 * @param {number} options.scrollSensitivity - Wheel scroll sensitivity (1-10)
 * @param {string} options.scrollBehavior - 'smooth' or 'auto'
 * @returns {Object} Hook utilities
 */
export const useHorizontalScroll = ({
  sectionsCount = 1,
  onSectionChange,
  enableWheelScroll = true,
  enableTouch = true,
  scrollSensitivity = 1,
  scrollBehavior = 'smooth'
} = {}) => {
  const containerRef = useRef(null);
  const currentSection = useRef(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef(null);
  const touchStartRef = useRef(null);
  const lastWheelTime = useRef(0);

  // Memoize scroll options
  const scrollOptions = useMemo(() => ({
    behavior: scrollBehavior
  }), [scrollBehavior]);

  // Debounce scroll events to prevent excessive updates
  const debouncedScrollEnd = useCallback(() => {
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  }, []);

  // Handle wheel scrolling to horizontal with throttling
  const handleWheel = useCallback((event) => {
    if (!enableWheelScroll || !containerRef.current || sectionsCount <= 1 || isScrolling) {
      return;
    }
    
    const now = Date.now();
    const timeDiff = now - lastWheelTime.current;
    
    // Throttle wheel events to prevent excessive scrolling
    if (timeDiff < 50) return;
    
    event.preventDefault();
    lastWheelTime.current = now;
    setIsScrolling(true);
    
    const container = containerRef.current;
    const scrollAmount = event.deltaY * scrollSensitivity;
    
    container.scrollTo({
      left: container.scrollLeft + scrollAmount,
      ...scrollOptions
    });
    
    debouncedScrollEnd();
  }, [enableWheelScroll, sectionsCount, isScrolling, scrollSensitivity, scrollOptions, debouncedScrollEnd]);

  // Handle touch start for swipe navigation
  const handleTouchStart = useCallback((event) => {
    if (!enableTouch || !containerRef.current || sectionsCount <= 1) return;
    
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
      time: Date.now()
    };
  }, [enableTouch, sectionsCount]);

  // Handle touch end for swipe navigation
  const handleTouchEnd = useCallback((event) => {
    if (!enableTouch || !touchStartRef.current || !containerRef.current || sectionsCount <= 1) {
      return;
    }
    
    const touchEnd = {
      x: event.changedTouches[0].clientX,
      y: event.changedTouches[0].clientY,
      time: Date.now()
    };
    
    const deltaX = touchStartRef.current.x - touchEnd.x;
    const deltaY = touchStartRef.current.y - touchEnd.y;
    const timeDiff = touchEnd.time - touchStartRef.current.time;
    
    // Check if it's a horizontal swipe (not vertical scroll)
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50 && timeDiff < 300) {
      event.preventDefault();
      
      if (deltaX > 0) {
        navigateNext();
      } else {
        navigatePrevious();
      }
    }
    
    touchStartRef.current = null;
  }, [enableTouch, sectionsCount]);

  // Handle scroll position tracking with intersection observer fallback
  const handleScroll = useCallback(() => {
    if (!containerRef.current || isScrolling) return;
    
    const container = containerRef.current;
    const sectionWidth = container.clientWidth;
    const scrollPosition = container.scrollLeft;
    const newSection = Math.round(scrollPosition / sectionWidth);
    
    if (newSection !== currentSection.current && newSection >= 0 && newSection < sectionsCount) {
      currentSection.current = newSection;
      onSectionChange?.(newSection);
      
      // Development logging
      if (import.meta.env.MODE === 'development') {
        console.log(`🔄 Section changed to: ${newSection}`);
      }
    }
  }, [sectionsCount, onSectionChange, isScrolling]);

  // Navigate to specific section with bounds checking
  const navigateToSection = useCallback((sectionIndex) => {
    if (!containerRef.current || 
        sectionIndex < 0 || 
        sectionIndex >= sectionsCount ||
        sectionIndex === currentSection.current ||
        isScrolling) {
      return false;
    }
    
    setIsScrolling(true);
    
    const container = containerRef.current;
    const sectionWidth = container.clientWidth;
    const targetPosition = sectionIndex * sectionWidth;
    
    container.scrollTo({
      left: targetPosition,
      ...scrollOptions
    });
    
    currentSection.current = sectionIndex;
    onSectionChange?.(sectionIndex);
    
    // Development logging
    if (import.meta.env.MODE === 'development') {
      console.log(`🧭 Navigated to section: ${sectionIndex}`);
    }
    
    debouncedScrollEnd();
    return true;
  }, [sectionsCount, onSectionChange, isScrolling, scrollOptions, debouncedScrollEnd]);

  // Navigate to next section
  const navigateNext = useCallback(() => {
    const nextSection = currentSection.current + 1;
    return navigateToSection(nextSection);
  }, [navigateToSection]);

  // Navigate to previous section
  const navigatePrevious = useCallback(() => {
    const prevSection = currentSection.current - 1;
    return navigateToSection(prevSection);
  }, [navigateToSection]);

  // Navigate to first section
  const navigateToFirst = useCallback(() => {
    return navigateToSection(0);
  }, [navigateToSection]);

  // Navigate to last section
  const navigateToLast = useCallback(() => {
    return navigateToSection(sectionsCount - 1);
  }, [navigateToSection, sectionsCount]);

  // Reset to first section
  const resetToFirst = useCallback(() => {
    return navigateToFirst();
  }, [navigateToFirst]);

  // Check if can navigate in direction
  const canNavigateNext = useMemo(() => {
    return currentSection.current < sectionsCount - 1;
  }, [sectionsCount]);

  const canNavigatePrevious = useMemo(() => {
    return currentSection.current > 0;
  }, []);

  // Keyboard navigation handler
  const handleKeyDown = useCallback((event) => {
    if (!containerRef.current || sectionsCount <= 1 || isScrolling) return;
    
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        navigatePrevious();
        break;
      case 'ArrowRight':
        event.preventDefault();
        navigateNext();
        break;
      case 'Home':
        event.preventDefault();
        navigateToFirst();
        break;
      case 'End':
        event.preventDefault();
        navigateToLast();
        break;
      default:
        break;
    }
  }, [sectionsCount, isScrolling, navigateNext, navigatePrevious, navigateToFirst, navigateToLast]);

  // Attach event listeners with proper cleanup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const wheelOptions = { passive: false };
    const touchOptions = { passive: false };
    const scrollOptions = { passive: true };

    container.addEventListener('wheel', handleWheel, wheelOptions);
    container.addEventListener('touchstart', handleTouchStart, touchOptions);
    container.addEventListener('touchend', handleTouchEnd, touchOptions);
    container.addEventListener('scroll', handleScroll, scrollOptions);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('scroll', handleScroll);
      document.removeEventListener('keydown', handleKeyDown);
      
      // Clear any pending timeouts
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleWheel, handleTouchStart, handleTouchEnd, handleScroll, handleKeyDown]);

  // Development mode performance monitoring
  useEffect(() => {
    if (import.meta.env.MODE === 'development' && window.__SAVI_DEV__) {
      window.__SAVI_DEV__.logRender('useHorizontalScroll');
    }
  });

  return {
    containerRef,
    navigateToSection,
    navigateNext,
    navigatePrevious,
    navigateToFirst,
    navigateToLast,
    resetToFirst,
    getCurrentSection: () => currentSection.current,
    canNavigateNext,
    canNavigatePrevious,
    isScrolling,
    sectionsCount
  };
};

export default useHorizontalScroll;
