import React, { memo, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import HomeContainer from '../HomeContainer/HomeContainer';
import PagesContainer from '../PagesContainer/PagesContainer';
import { ViewportProvider } from '../../contexts/ViewportContext';
import styles from './ContainerManager.module.css';

const ContainerManager = memo(() => {
  const location = useLocation();
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const pagesRoutes = ['/projects/interactive-demos', '/projects/live-projects', '/resume'];
    const shouldFlip = pagesRoutes.includes(location.pathname);
    setIsFlipped(shouldFlip);
  }, [location.pathname]);

  return (
    <ViewportProvider>
      <div className={styles.containerManager}>
        <div className={`${styles.flipContainer} ${isFlipped ? styles.flipped : ''}`}>
          
          <div className={styles.flipFront}>
            <HomeContainer />
          </div>
          
          <div className={styles.flipBack}>
            <PagesContainer />
          </div>
          
        </div>
      </div>
    </ViewportProvider>
  );
});

ContainerManager.displayName = 'ContainerManager';

export default ContainerManager;
