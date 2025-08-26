import React, { memo, useMemo, useCallback, useRef, useEffect, useState, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { useViewport } from '../../contexts/ViewportContext';
import Skills from '../../sections/Skills/Skills';
import Vision from '../../sections/Vision/Vision';
import Contact from '../../sections/Contact/Contact/Contact';
import styles from './HomeContainer.module.css';

const PlaceholderSection = memo(({ name, icon }) => (
  <div className={styles.placeholderSection}>
    <div className={styles.placeholderContent}>
      <div className={styles.placeholderIcon}>{icon}</div>
      <h2 className={styles.placeholderTitle}>{name}</h2>
      <p className={styles.placeholderText}>
        This section will contain your {name.toLowerCase()} content.
      </p>
    </div>
  </div>
));

PlaceholderSection.displayName = 'PlaceholderSection';

const LoadingComponent = memo(({ message = 'Loading...' }) => (
  <div className={styles.loadingContainer}>
    <div className={styles.loadingSpinner}></div>
    <span className={styles.loadingText}>{message}</span>
  </div>
));

LoadingComponent.displayName = 'LoadingComponent';

const HomeContainer = memo(({ className = '', ...props }) => {
  const location = useLocation();
  const { dimensions, containerRef } = useViewport();
  const contentRef = useRef(null);
  const wheelTimeoutRef = useRef(null);
  const isTransitioning = useRef(false);
  const wheelDeltaAccumulator = useRef(0);
  
  const [currentSection, setCurrentSection] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const sectionsConfig = useMemo(() => [
    { 
      id: 'skills', 
      name: 'Skills', 
      icon: '⚡',
      component: () => <Skills />
    },
    { 
      id: 'vision', 
      name: 'Vision', 
      icon: '🔮',
      component: () => <Vision />
    },
    { 
    id: 'contact', 
    name: 'Contact', 
    icon: '📞',
    component: () => <Contact /> 
  }
  ], []);

  const handleWheelScroll = useCallback((event) => {
    if (!contentRef.current || sectionsConfig.length <= 1 || isTransitioning.current) return;
    
    event.preventDefault();
    
    wheelDeltaAccumulator.current += event.deltaY;
    
    if (wheelTimeoutRef.current) {
      clearTimeout(wheelTimeoutRef.current);
    }
    
    wheelTimeoutRef.current = setTimeout(() => {
      const threshold = 100;
      const accumulatedDelta = wheelDeltaAccumulator.current;
      
      if (Math.abs(accumulatedDelta) > threshold) {
        let newSection = currentSection;
        
        if (accumulatedDelta > 0 && currentSection < sectionsConfig.length - 1) {
          newSection = currentSection + 1;
        } else if (accumulatedDelta < 0 && currentSection > 0) {
          newSection = currentSection - 1;
        }
        
        if (newSection !== currentSection) {
          navigateToSectionSmooth(newSection);
        }
      }
      
      wheelDeltaAccumulator.current = 0;
    }, 150);
    
  }, [currentSection, sectionsConfig.length]);

  const handleKeyDown = useCallback((event) => {
    if (!contentRef.current || sectionsConfig.length <= 1 || isTransitioning.current) return;
    
    let newSection = currentSection;
    
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        if (currentSection > 0) {
          newSection = currentSection - 1;
        }
        break;
        
      case 'ArrowRight':
      case 'ArrowDown':
        if (currentSection < sectionsConfig.length - 1) {
          newSection = currentSection + 1;
        }
        break;
        
      case 'Home':
        newSection = 0;
        break;
        
      case 'End':
        newSection = sectionsConfig.length - 1;
        break;
        
      default:
        return; 
    }
    
    if (newSection !== currentSection) {
      event.preventDefault(); 
      navigateToSectionSmooth(newSection);
    }
  }, [currentSection, sectionsConfig.length]);

  const navigateToSectionSmooth = useCallback((sectionIndex) => {
    if (!contentRef.current || sectionIndex < 0 || sectionIndex >= sectionsConfig.length || isTransitioning.current) return;
    
    isTransitioning.current = true;
    setCurrentSection(sectionIndex);
    
    const container = contentRef.current;
    const sectionWidth = container.clientWidth;
    const targetPosition = sectionIndex * sectionWidth;
    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    
    container.scrollTo({
      left: targetPosition,
      behavior: 'smooth'
    });
    
    const progress = maxScrollLeft > 0 ? (targetPosition / maxScrollLeft) * 100 : 0;
    setScrollProgress(progress);
    
    setTimeout(() => {
      isTransitioning.current = false;
    }, 800);
    
  }, [sectionsConfig.length]);

  const handleScroll = useCallback(() => {
    if (!contentRef.current || isTransitioning.current) return;
    
    const container = contentRef.current;
    const sectionWidth = container.clientWidth;
    const scrollPosition = container.scrollLeft;
    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    const newSection = Math.round(scrollPosition / sectionWidth);
    
    const progress = maxScrollLeft > 0 ? (scrollPosition / maxScrollLeft) * 100 : 0;
    setScrollProgress(progress);
    
    if (newSection !== currentSection && newSection >= 0 && newSection < sectionsConfig.length) {
      setCurrentSection(newSection);
    }
  }, [currentSection, sectionsConfig.length]);

  const handleProgressBarClick = useCallback((event) => {
    if (!contentRef.current || isTransitioning.current) return;
    
    const progressBar = event.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const clickPosition = event.clientX - rect.left;
    const progressPercent = (clickPosition / rect.width) * 100;
    
    const container = contentRef.current;
    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    const targetScrollLeft = (progressPercent / 100) * maxScrollLeft;
    
    const sectionWidth = container.clientWidth;
    const newSection = Math.round(targetScrollLeft / sectionWidth);
    const clampedSection = Math.max(0, Math.min(sectionsConfig.length - 1, newSection));
    
    navigateToSectionSmooth(clampedSection);
  }, [sectionsConfig.length, navigateToSectionSmooth]);

  useEffect(() => {
    setCurrentSection(0);
    setScrollProgress(0);
    wheelDeltaAccumulator.current = 0;
    isTransitioning.current = false;
    
    if (contentRef.current) {
      contentRef.current.scrollTo({
        left: 0,
        behavior: 'smooth'
      });
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDownGlobal = (event) => {
      handleKeyDown(event);
    };

    window.addEventListener('keydown', handleKeyDownGlobal);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDownGlobal);
    };
  }, [handleKeyDown]);

  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheelScroll, { 
      passive: false,
      capture: true
    });

    return () => {
      if (wheelTimeoutRef.current) {
        clearTimeout(wheelTimeoutRef.current);
      }
      container.removeEventListener('wheel', handleWheelScroll, { capture: true });
    };
  }, [handleWheelScroll]);

  const renderSections = useMemo(() => {
    return sectionsConfig.map((section, index) => {
      const SectionComponent = section.component;
      const isActive = currentSection === index;
      
      return (
        <div 
          key={`${section.id}-${index}`} 
          className={`${styles.section} ${isActive ? styles.activeSection : ''}`}
        >
          <Suspense fallback={<LoadingComponent message={`Loading ${section.name}...`} />}>
            <SectionComponent 
              isActive={isActive}
              sectionIndex={index}
            />
          </Suspense>
        </div>
      );
    });
  }, [sectionsConfig, currentSection]);

  return (
    <div 
      className={styles.homeContainerWrapper} 
      ref={containerRef}
      style={{
        '--container-width': `${dimensions.width}px`,
        '--container-height': `${dimensions.height}px`,
        '--container-vw': `${dimensions.vw}px`,
        '--container-vh': `${dimensions.vh}px`,
      }}
      tabIndex={0}
    >
      <div className={`${styles.homeContainer} ${className}`}>     
        <div 
          className={styles.homeContainerContent}
          ref={contentRef}
          onScroll={handleScroll}
        >
          <div className={styles.sectionsContainer}>
            {renderSections}
          </div>
        </div>
        
        {sectionsConfig.length > 1 && (
          <div className={styles.progressSliderContainer}>
            <div 
              className={styles.progressSlider}
              onClick={handleProgressBarClick}
            >

              <div 
                className={styles.progressFill}
                style={{ width: `${scrollProgress}%` }}
              />
            </div>


          </div>
        )}
      </div>
    </div>
  );
});

HomeContainer.displayName = 'HomeContainer';

export default HomeContainer;
