import React, { memo, useMemo, useRef, useEffect, useState, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { useViewport } from '../../contexts/ViewportContext';
import Resume from '../../pages/Resume/Resume'; 
import InteractiveDemoPage from '../../pages/InteractiveDemo/InteractiveDemoPage';
import LiveProjectsPage from '../../pages/LiveProjectsPage/LiveProjectsPage';
import Hero from '../../sections/Hero/Hero'; 

import styles from '../HomeContainer/HomeContainer.module.css';

const PlaceholderPage = memo(({ name, icon, description }) => (
  <div className={styles.placeholderSection}>
    <div className={styles.placeholderContent}>
      <div className={styles.placeholderIcon}>{icon}</div>
      <h2 className={styles.placeholderTitle}>{name}</h2>
      <p className={styles.placeholderText}>{description}</p>
      <div style={{
        padding: 'calc(var(--container-vw) * 2)',
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '12px',
        marginTop: 'calc(var(--container-vh) * 2)',
        maxWidth: 'calc(var(--container-vw) * 50)'
      }}>
        <p style={{ fontSize: 'calc(var(--container-vw) * 1)', opacity: 0.8, margin: 0 }}>
          Add your {name.toLowerCase()} content here when ready!
        </p>
      </div>
    </div>
  </div>
));

PlaceholderPage.displayName = 'PlaceholderPage';

const LoadingComponent = memo(({ message = 'Loading...' }) => (
  <div className={styles.loadingContainer}>
    <div className={styles.loadingSpinner}></div>
    <span className={styles.loadingText}>{message}</span>
  </div>
));

LoadingComponent.displayName = 'LoadingComponent';

const PagesContainer = memo(({ className = '', ...props }) => {
  const location = useLocation();
  const { dimensions } = useViewport();
  const containerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState('interactive-demos');

  useEffect(() => {
    switch (location.pathname) {
      case '/projects/interactive-demos':
        setCurrentPage('interactive-demos');
        break;
      case '/projects/live-projects':
        setCurrentPage('live-projects');
        break;
      case '/resume':
        setCurrentPage('resume');
        break;
      case '/about':
        setCurrentPage('about');
        break;
      default:
        setCurrentPage('home');
    }
  }, [location.pathname]);

  const isOnPagesRoute = useMemo(() => {
    return ['/projects/interactive-demos', '/projects/live-projects', '/resume'].includes(location.pathname);
  }, [location.pathname]);

  const renderPage = useMemo(() => {
    if (!isOnPagesRoute) {
      return (
        <PlaceholderPage 
          name="Home" 
          icon="🏠" 
          description="Navigate to sections using the main portfolio"
        />
      );
    }

    switch (currentPage) {
      case 'interactive-demos':
        return (
          <Suspense fallback={<LoadingComponent message="Loading Interactive Demos..." />}>
            <InteractiveDemoPage />
          </Suspense>
        );
      case 'live-projects':
        return (
          <Suspense fallback={<LoadingComponent message="Loading Live Projects..." />}>
            <LiveProjectsPage />
          </Suspense>
        );
      case 'resume':
        return (
          <Suspense fallback={<LoadingComponent message="Loading Resume..." />}>
            <Resume />
          </Suspense>
        );
      case 'about':
        return (
          <Suspense fallback={<LoadingComponent message="Loading About..." />}>
            <Hero />
          </Suspense>
        );
      default:
        return (
          <PlaceholderPage 
            name="Page Not Found" 
            icon="❓" 
            description="The requested page could not be found."
          />
        );
    }
  }, [currentPage, isOnPagesRoute]);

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
    >
      <div className={`${styles.homeContainer} ${className}`}>
        <div className={styles.homeContainerContent}>
          <div className={styles.sectionsContainer}>
            <div className={styles.section}>
              {renderPage}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

PagesContainer.displayName = 'PagesContainer';

export default PagesContainer;
