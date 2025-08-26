import React, { useState, useEffect, useRef, memo, useMemo, useCallback, useLayoutEffect } from 'react';
import { Code, Database, Globe, Layers, Server, Cog } from 'lucide-react';
import { useViewport } from '../../contexts/ViewportContext';
import { GlassCard } from '../../components/UI';
import { useInView } from '../../hooks/useInView';
import Lenis from "lenis";
import styles from './Skills.module.css';

const Skills = memo(() => {
  const { dimensions } = useViewport();
  const [activeSection, setActiveSection] = useState(null);
  const skillsRef = useRef(null);
  const scrollerRef = useRef(null);
  const lenisRef = useRef(null);
  const animationFrameRef = useRef(null);
  const cardsRef = useRef([]);
  const lastTransformsRef = useRef(new Map());
  const isUpdatingRef = useRef(false);
  const stackCompletedRef = useRef(false);
  const isInView = useInView(skillsRef, { threshold: 0.3 });

  // ScrollStack configuration
  const scrollConfig = {
    itemDistance: 100,
    itemScale: 0.03,
    itemStackDistance: 30,
    stackPosition: "20%",
    scaleEndPosition: "10%",
    baseScale: 0.85,
    rotationAmount: 2,
    blurAmount: 1
  };

  const skills = useMemo(() => [
    { name: 'Java', icon: '☕', level: 15, category: 'backend' },
    { name: 'Spring Boot', icon: '🍃', level: 10, category: 'backend' },
    { name: 'React', icon: '⚛️', level: 85, category: 'frontend' },
    { name: 'Node.js', icon: '🟢', level: 20, category: 'backend' },
    { name: 'MySQL', icon: '🗄️', level: 85, category: 'database' },
    { name: 'MongoDB', icon: '🍃', level: 15, category: 'database' },
    { name: 'JavaScript', icon: '🟨', level: 80, category: 'frontend' },
    { name: 'HTML/CSS', icon: '🎨', level: 85, category: 'frontend' },
    { name: 'Git', icon: '📚', level: 80, category: 'tools' }
  ], []);

  const skillCategories = useMemo(() => [
    {
      title: 'Frontend Development',
      icon: Globe,
      skills: skills.filter(skill => skill.category === 'frontend'),
      description: 'Building responsive and interactive user interfaces'
    },
    {
      title: 'Backend Development', 
      icon: Server,
      skills: skills.filter(skill => skill.category === 'backend'),
      description: 'Server-side development and API creation'
    },
    {
      title: 'Database & Tools',
      icon: Database,
      skills: skills.filter(skill => ['database', 'tools'].includes(skill.category)),
      description: 'Data management and development tools'
    }
  ], [skills]);

  const calculateProgress = useCallback((scrollTop, start, end) => {
    if (scrollTop < start) return 0;
    if (scrollTop > end) return 1;
    return (scrollTop - start) / (end - start);
  }, []);

  const parsePercentage = useCallback((value, containerHeight) => {
    if (typeof value === 'string' && value.includes('%')) {
      return (parseFloat(value) / 100) * containerHeight;
    }
    return parseFloat(value);
  }, []);

  const updateCardTransforms = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !cardsRef.current.length || isUpdatingRef.current) return;

    isUpdatingRef.current = true;

    const scrollTop = scroller.scrollTop;
    const containerHeight = scroller.clientHeight;
    const stackPositionPx = parsePercentage(scrollConfig.stackPosition, containerHeight);
    const scaleEndPositionPx = parsePercentage(scrollConfig.scaleEndPosition, containerHeight);
    const endElement = scroller.querySelector('.scroll-stack-end');
    const endElementTop = endElement ? endElement.offsetTop : 0;

    cardsRef.current.forEach((card, i) => {
      if (!card) return;

      const cardTop = card.offsetTop;
      const triggerStart = cardTop - stackPositionPx - (scrollConfig.itemStackDistance * i);
      const triggerEnd = cardTop - scaleEndPositionPx;
      const pinStart = cardTop - stackPositionPx - (scrollConfig.itemStackDistance * i);
      const pinEnd = endElementTop - containerHeight / 2;

      const scaleProgress = calculateProgress(scrollTop, triggerStart, triggerEnd);
      const targetScale = scrollConfig.baseScale + (i * scrollConfig.itemScale);
      const scale = 1 - scaleProgress * (1 - targetScale);
      const rotation = scrollConfig.rotationAmount ? i * scrollConfig.rotationAmount * scaleProgress : 0;

      let blur = 0;
      if (scrollConfig.blurAmount) {
        let topCardIndex = 0;
        for (let j = 0; j < cardsRef.current.length; j++) {
          const jCardTop = cardsRef.current[j].offsetTop;
          const jTriggerStart = jCardTop - stackPositionPx - (scrollConfig.itemStackDistance * j);
          if (scrollTop >= jTriggerStart) {
            topCardIndex = j;
          }
        }
        
        if (i < topCardIndex) {
          const depthInStack = topCardIndex - i;
          blur = Math.max(0, depthInStack * scrollConfig.blurAmount);
        }
      }

      let translateY = 0;
      const isPinned = scrollTop >= pinStart && scrollTop <= pinEnd;
      
      if (isPinned) {
        translateY = scrollTop - cardTop + stackPositionPx + (scrollConfig.itemStackDistance * i);
      } else if (scrollTop > pinEnd) {
        translateY = pinEnd - cardTop + stackPositionPx + (scrollConfig.itemStackDistance * i);
      }

      const newTransform = {
        translateY: Math.round(translateY * 100) / 100,
        scale: Math.round(scale * 1000) / 1000,
        rotation: Math.round(rotation * 100) / 100,
        blur: Math.round(blur * 100) / 100
      };

      const lastTransform = lastTransformsRef.current.get(i);
      const hasChanged = !lastTransform || 
        Math.abs(lastTransform.translateY - newTransform.translateY) > 0.1 ||
        Math.abs(lastTransform.scale - newTransform.scale) > 0.001 ||
        Math.abs(lastTransform.rotation - newTransform.rotation) > 0.1 ||
        Math.abs(lastTransform.blur - newTransform.blur) > 0.1;

      if (hasChanged) {
        const transform = `translate3d(0, ${newTransform.translateY}px, 0) scale(${newTransform.scale}) rotate(${newTransform.rotation}deg)`;
        const filter = newTransform.blur > 0 ? `blur(${newTransform.blur}px)` : '';

        card.style.transform = transform;
        card.style.filter = filter;
        
        lastTransformsRef.current.set(i, newTransform);
      }

      if (i === cardsRef.current.length - 1) {
        const isInView = scrollTop >= pinStart && scrollTop <= pinEnd;
        if (isInView && !stackCompletedRef.current) {
          stackCompletedRef.current = true;
        } else if (!isInView && stackCompletedRef.current) {
          stackCompletedRef.current = false;
        }
      }
    });

    isUpdatingRef.current = false;
  }, [calculateProgress, parsePercentage]);

  const handleScroll = useCallback(() => {
    updateCardTransforms();
  }, [updateCardTransforms]);

  const setupLenis = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const lenis = new Lenis({
      wrapper: scroller,
      content: scroller.querySelector('.scroll-stack-inner'),
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
      infinite: false,
      gestureOrientationHandler: true,
      normalizeWheel: true,
      wheelMultiplier: 1,
      touchInertiaMultiplier: 35,
      lerp: 0.1,
      syncTouch: true,
      syncTouchLerp: 0.075,
      touchInertia: 0.6,
    });

    lenis.on('scroll', handleScroll);

    const raf = (time) => {
      lenis.raf(time);
      animationFrameRef.current = requestAnimationFrame(raf);
    };
    animationFrameRef.current = requestAnimationFrame(raf);

    lenisRef.current = lenis;
    return lenis;
  }, [handleScroll]);

  const handleSkillHover = useCallback((skillName) => {
    setActiveSection(skillName);
  }, []);

  const handleSkillLeave = useCallback(() => {
    setActiveSection(null);
  }, []);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const cards = Array.from(scroller.querySelectorAll(".scroll-stack-card"));
    cardsRef.current = cards;
    const transformsCache = lastTransformsRef.current;

    cards.forEach((card, i) => {
      if (i < cards.length - 1) {
        card.style.marginBottom = `${scrollConfig.itemDistance}px`;
      }
      card.style.willChange = 'transform, filter';
      card.style.transformOrigin = 'top center';
      card.style.backfaceVisibility = 'hidden';
      card.style.transform = 'translateZ(0)';
      card.style.webkitTransform = 'translateZ(0)';
      card.style.perspective = '1000px';
      card.style.webkitPerspective = '1000px';
    });

    setupLenis();
    updateCardTransforms();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
      }
      stackCompletedRef.current = false;
      cardsRef.current = [];
      transformsCache.clear();
      isUpdatingRef.current = false;
    };
  }, [setupLenis, updateCardTransforms]);

  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        console.log('Skills section is now in view');
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [isInView]);

  return (
    <div 
      ref={skillsRef}
      className={styles.portfolioContainer}
      style={{
        '--container-width': `${dimensions.width}px`,
        '--container-height': `${dimensions.height}px`,
        '--container-vw': `${dimensions.vw}px`,
        '--container-vh': `${dimensions.vh}px`,
      }}
    >
      <div 
        className={`${styles.scrollStackScroller}`}
        ref={scrollerRef}
      >
        <div className="scroll-stack-inner">
          <section className={styles.pageHeader}>
            <div className={styles.pageHero}>
              <h1 className={styles.pageTitle}>Technical Skills</h1>
              <p className={styles.pageSubtitle}>
                A comprehensive overview of my technical expertise and proficiency levels
              </p>
            </div>
          </section>

          <section className={styles.skillsSection}>
            <div className={`${styles.skillsOverview} scroll-stack-card`}>
              <GlassCard className={styles.skillsIntroCard}>
                <div className={styles.skillsIntro}>
                  <Layers className={styles.skillsIcon} />
                  <h2>My Technical Journey</h2>
                  <p>
                    Over the course of my development journey, I've cultivated expertise across multiple technologies and frameworks. Here's a breakdown of my technical skills and proficiency levels.
                  </p>
                </div>
              </GlassCard>
            </div>

            <div className={styles.skillsCategories}>
              {skillCategories.map((category, categoryIndex) => {
                const IconComponent = category.icon;
                
                return (
                  <div key={categoryIndex} className="scroll-stack-card">
                    <GlassCard 
                      className={`${styles.skillsCategoryCard} ${isInView ? styles.inView : ''}`}
                      style={{
                        '--animation-delay': `${categoryIndex * 0.2}s`
                      }}
                    >
                      <div className={styles.cardHeader}>
                        <IconComponent className={styles.cardIcon} />
                        <div className={styles.cardTitleSection}>
                          <h3>{category.title}</h3>
                          <p className={styles.cardDescription}>{category.description}</p>
                        </div>
                      </div>
                      
                      <div className={styles.skillsGrid}>
                        {category.skills.map((skill, index) => (
                          <div 
                            key={index} 
                            className={`${styles.skillItem} ${
                              activeSection === skill.name ? styles.active : ''
                            }`}
                            onMouseEnter={() => handleSkillHover(skill.name)}
                            onMouseLeave={handleSkillLeave}
                            style={{
                              '--skill-delay': `${(categoryIndex * category.skills.length + index) * 0.1}s`
                            }}
                          >
                            <div className={styles.skillHeader}>
                              <span className={styles.skillIcon}>{skill.icon}</span>
                              <span className={styles.skillName}>{skill.name}</span>
                            </div>
                            
                            <div className={styles.skillBar}>
                              <div 
                                className={styles.skillProgress} 
                                style={{ 
                                  '--skill-level': `${skill.level}%`,
                                  width: isInView ? `${skill.level}%` : '0%'
                                }}
                              ></div>
                            </div>
                            
                            <span className={styles.skillPercentage}>{skill.level}%</span>
                            
                            {activeSection === skill.name && (
                              <div className={styles.skillTooltip}>
                                {skill.level}% proficiency in {skill.name}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  </div>
                );
              })}
            </div>
          </section>
          
          {/* Spacer so the last pin can release cleanly */}
          <div className="scroll-stack-end" />
        </div>
      </div>
    </div>
  );
});

Skills.displayName = 'Skills';

export default Skills;
