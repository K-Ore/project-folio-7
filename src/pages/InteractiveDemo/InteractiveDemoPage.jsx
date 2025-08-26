import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Play, Clock, Star } from 'lucide-react';
import { useViewport } from '../../contexts/ViewportContext';
import styles from './InteractiveDemoPage.module.css';

const InteractiveDemoPage = () => {
  const { dimensions } = useViewport();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [radius, setRadius] = useState(200);

  // Demo projects data
  const projects = [
    {
      id: 1,
      title: "Weather Forecast Application",
      description: "Real-time weather forecast application that provides 5-day weather predictions for any city worldwide.",
      technologies: ["React", "OpenWeather API"],
      date: "06-08-2025",
      hasDemo: true
    },
    {
      id: 2,
      title: "QR Code Generator & Reader",
      description: "Convert any URL or text into a QR code, or scan a QR code to reveal its content. Modern, secure, and easy to use.",
      technologies: ["React", "JavaScript", "CSS", "Vite"],
      github: "https://github.com/K-Ore/qrcode.git",
      live: " ",
      date: "09-08-2025",
      hasDemo: true
    },
    {
      id: 3,
      title: "URL Shortener",
      description: "Transform long URLs into short, shareable links. Track clicks, manage your shortened URLs, and monitor analytics with this modern URL shortening tool.",
      technologies: ["React", "URL APIs", "JavaScript", "CSS"],
      github: "https://github.com/K-Ore/url-shortner.git",
      live: " ",
      date: false,
      hasDemo: true
    }
  ];

  const upcomingProject = {
    id: 'upcoming',
    title: "AI-Powered Code Assistant",
    description: "An intelligent coding companion that helps developers write better code with AI-powered suggestions, real-time debugging, and smart refactoring capabilities.",
    technologies: ["React", "AI/ML", "TypeScript", "Node.js", "Python"],
    date: "Q2 2025",
    hasDemo: true,
    isUpcoming: true
  };

  const allProjects = [...projects, upcomingProject];

  useEffect(() => {
    if (dimensions.width < 480) setRadius(dimensions.vw * 15);
    else if (dimensions.width < 768) setRadius(dimensions.vw * 18);
    else if (dimensions.width < 1024) setRadius(dimensions.vw * 22);
    else setRadius(dimensions.vw * 28);
  }, [dimensions]);

  const goToNext = useCallback(() => {
    setCurrentIndex(prevIndex => (prevIndex === allProjects.length - 1 ? 0 : prevIndex + 1));
  }, [allProjects.length]);

  const goToSlide = (index) => setCurrentIndex(index);

  useEffect(() => {
    if (isHovered) return;
    
    const interval = setInterval(() => {
      goToNext();
    }, 4000); 
    
    return () => clearInterval(interval);
  }, [isHovered, goToNext]);

  const getSlidePosition = (index, currentIndex, totalSlides) => {
    const distance = index - currentIndex;
    if (distance > totalSlides / 2) return distance - totalSlides;
    if (distance < -totalSlides / 2) return distance + totalSlides;
    return distance;
  };

  const getSlideStyle = (position) => {
    const angle = (360 / allProjects.length) * position;
    if (position === 0) {
      return { 
        transform: `translateZ(0) scale(1.1)`, 
        zIndex: 10, 
        opacity: 1, 
        filter: 'blur(0px)' 
      };
    }
    if (Math.abs(position) === 1) {
      const translateX = position > 0 ? radius * 0.9 : -radius * 0.9;
      return { 
        transform: `translateX(${translateX}px) translateZ(-120px) rotateY(${-angle * 0.3}deg) scale(0.9)`, 
        zIndex: 5, 
        opacity: 0.8, 
        filter: 'blur(1px)' 
      };
    }
    return { 
      transform: `translateZ(-250px) scale(0.75)`, 
      zIndex: 1, 
      opacity: 0.5, 
      filter: 'blur(3px)' 
    };
  };

  return (
    <div 
      className={styles.pageWrapper}
      style={{
        '--container-width': `${dimensions.width}px`,
        '--container-height': `${dimensions.height}px`,
        '--container-vw': `${dimensions.vw}px`,
        '--container-vh': `${dimensions.vh}px`,
      }}
    >
      {/* Removed header section */}
      
      <main className={styles.pageContent}>
        <div 
          className={styles.carouselContainer}
          onMouseEnter={() => setIsHovered(true)} 
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className={styles.carouselStage}>
            {allProjects.map((project, index) => {
              const position = getSlidePosition(index, currentIndex, allProjects.length);
              const style = getSlideStyle(position);
              
              return (
                <div 
                  key={project.id} 
                  className={styles.carouselSlide} 
                  style={{
                    ...style,
                    transition: 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  }} 
                  onClick={() => position !== 0 && goToSlide(index)}
                >
                  <div className={`${styles.projectCard} ${project.isUpcoming ? styles.upcomingCard : ''}`}>
                    <div className={styles.cardContent}>
                      <div className={styles.cardHeader}>
                        <h3 className={styles.projectTitle}>
                          {project.title}
                          {project.isUpcoming && (
                            <span className={styles.upcomingBadge}>
                              <Star size={14} />
                              <span>Coming Soon</span>
                            </span>
                          )}
                        </h3>
                        <div className={`${styles.projectDate} ${project.isUpcoming ? styles.upcomingDate : ''}`}>
                          {project.isUpcoming ? <Clock size={14} /> : <Calendar size={14} />}
                          <span>{project.date ? project.date.toString() : "TBA"}</span>
                        </div>
                      </div>
                      
                      <p className={styles.projectDescription}>
                        {project.description}
                      </p>
                      
                      <div className={styles.technologiesContainer}>
                        {project.technologies.map((tech, techIndex) => (
                          <span key={techIndex} className={`${styles.techTag} ${project.isUpcoming ? styles.upcomingTech : ''}`}>
                            {tech}
                          </span>
                        ))}
                      </div>
                      
                      <div className={styles.cardActions}>
                        {project.isUpcoming ? (
                          <div className={styles.upcomingButton}>
                            <Clock size={14} />
                            <span>Coming Soon</span>
                          </div>
                        ) : (
                          <Link to={`/demo/${project.id}`} className={styles.demoButton}>
                            <Play size={14} />
                            <span>Try Demo</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className={styles.indicators}>
            {allProjects.map((project, index) => (
              <div 
                key={index}
                className={`${styles.indicator} ${index === currentIndex ? styles.active : ''} ${project.isUpcoming ? styles.upcomingIndicator : ''}`}
                onClick={() => goToSlide(index)}
                title={project.isUpcoming ? 'Upcoming Project' : project.title}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default InteractiveDemoPage;
