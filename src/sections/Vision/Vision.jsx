import React, { useState, useEffect, useCallback, useMemo, memo, useRef } from 'react';
import { Lightbulb, Target, Heart, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { GlassCard } from '../../components/UI'; 
import { useViewport } from '../../contexts/ViewportContext'; // Using ViewportContext instead of useHorizontalScroll
import styles from './Vision.module.css';

const Vision = memo(() => {
  const { dimensions } = useViewport();
  
  const visionPoints = useMemo(() => [
    {
      id: 'statement',
      icon: <Lightbulb size={32} />,
      title: 'Vision Statement',
      content: 'To create a bridge between ancient wisdom and modern technology, helping individuals discover their true potential through the logical application of spiritual principles. Transform is just the beginning of this mission to make timeless wisdom accessible, practical, and transformative for the digital age.'
    },
    {
      id: 'mission',
      icon: <Target size={32} />,
      title: 'Mission',
      content: 'To create innovative solutions that bridge the gap between ancient and modern technology, making spiritual principles accessible and practical.'
    },
    {
      id: 'values',
      icon: <Heart size={32} />,
      title: 'Values',
      content: 'Integrity, continuous learning, spiritual growth, and the belief that technology should serve humanity\'s higher purpose and well-being.'
    },
    {
      id: 'philosophy',
      icon: <BookOpen size={32} />,
      title: 'Philosophy',
      content: 'The same logical thinking that creates efficient code can unlock the profound wisdom found in ancient texts like the Vedas, Upanishads, and Bhagavad Gita.'
    }
  ], []);

  const VisionCarousel = memo(() => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [radius, setRadius] = useState(280);
    const carouselRef = useRef(null);

    const handleResize = useCallback(() => {
      if (window.innerWidth < 768) setRadius(180);
      else if (window.innerWidth < 1024) setRadius(250);
      else setRadius(280);
    }, []);

    useEffect(() => {
      handleResize();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, [handleResize]);

    const goToNext = useCallback(() => {
      setCurrentIndex(prevIndex => (prevIndex === visionPoints.length - 1 ? 0 : prevIndex + 1));
    }, [visionPoints.length]);

    const goToPrev = useCallback(() => {
      setCurrentIndex(prevIndex => (prevIndex === 0 ? visionPoints.length - 1 : prevIndex - 1));
    }, [visionPoints.length]);

    const goToSlide = useCallback((index) => {
      setCurrentIndex(index);
    }, []);

    useEffect(() => {
      if (isHovered) return;
      const interval = setInterval(goToNext, 5000);
      return () => clearInterval(interval);
    }, [isHovered, goToNext]);

    const getSlidePosition = useCallback((index, currentIndex, totalSlides) => {
      const distance = index - currentIndex;
      if (distance > totalSlides / 2) return distance - totalSlides;
      if (distance < -totalSlides / 2) return distance + totalSlides;
      return distance;
    }, []);

    const getSlideStyle = useCallback((position) => {
      const angle = (360 / visionPoints.length) * position;
      if (position === 0) {
        return { transform: `translateZ(0) scale(1.1)`, zIndex: 10, opacity: 1, filter: 'blur(0px)' };
      }
      if (Math.abs(position) === 1) {
        const translateX = position > 0 ? radius : -radius;
        return { 
          transform: `translateX(${translateX}px) translateZ(-150px) rotateY(${-angle * 0.4}deg) scale(0.9)`, 
          zIndex: 5, 
          opacity: 0.6, 
          filter: 'blur(3px)' 
        };
      }
      return { transform: `translateZ(-300px) scale(0.7)`, zIndex: 1, opacity: 0.3, filter: 'blur(5px)' };
    }, [radius, visionPoints.length]);

    const renderedSlides = useMemo(() => {
      return visionPoints.map((point, index) => {
        const position = getSlidePosition(index, currentIndex, visionPoints.length);
        const style = getSlideStyle(position);
        return (
          <div 
            key={point.id} 
            className={styles.visionCarouselSlide} 
            style={style} 
            onClick={() => position !== 0 && goToSlide(index)}
          >
            <GlassCard className={styles.visionPointCard}>
              <div className={styles.visionPointIcon}>{point.icon}</div>
              <div className={styles.visionPointContent}>
                <h3 className={styles.visionPointTitle}>{point.title}</h3>
                <p className={styles.visionPointText}>{point.content}</p>
              </div>
            </GlassCard>
          </div>
        );
      });
    }, [visionPoints, currentIndex, getSlidePosition, getSlideStyle, goToSlide]);

    return (
      <div 
        className={styles.visionCarouselContainer} 
        ref={carouselRef}
        onMouseEnter={() => setIsHovered(true)} 
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Navigation Arrows */}
        <button 
          className={`${styles.carouselNav} ${styles.carouselNavLeft}`}
          onClick={goToPrev}
          aria-label="Previous slide"
          type="button"
        >
          <ChevronLeft size={24} />
        </button>
        
        <button 
          className={`${styles.carouselNav} ${styles.carouselNavRight}`}
          onClick={goToNext}
          aria-label="Next slide"
          type="button"
        >
          <ChevronRight size={24} />
        </button>

        <div className={styles.visionCarouselStage}>
          {renderedSlides}
        </div>
        
        <div className={styles.visionCarouselIndicators}>
          {visionPoints.map((_, index) => (
            <div 
              key={index} 
              className={`${styles.visionCarouselIndicator} ${index === currentIndex ? styles.active : ''}`} 
              onClick={() => goToSlide(index)} 
            />
          ))}
        </div>
      </div>
    );
  });

  VisionCarousel.displayName = 'VisionCarousel';

  return (
    <div 
      className={styles.portfolioContainer}
      style={{
        '--container-width': `${dimensions.width}px`,
        '--container-height': `${dimensions.height}px`,
        '--container-vw': `${dimensions.vw}px`,
        '--container-vh': `${dimensions.vh}px`,
      }}
    >
      <section className={styles.visionSection}>
        <VisionCarousel />
      </section>
    </div>
  );
});

Vision.displayName = 'Vision';

export default Vision;
