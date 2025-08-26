import React from 'react';
import { Github, Calendar, Eye } from 'lucide-react';
import { useViewport } from '../../contexts/ViewportContext';
import Masonry from '../../components/Masonry/Masonry';
import styles from './LiveProjectsPage.module.css';

const LiveProjectsPage = () => {
  const { dimensions } = useViewport();

  const projects = [
    {
      id: "4",
      title: "Transform",
      description: "Discover timeless wisdom from Hindu scriptures and transform it into practical skills for modern life. Your journey to inner growth and spiritual enlightenment begins here.",
      github: "https://github.com/K-Ore/transform.git",
      live: "https://transform-weld.vercel.app/",
      date: "13-08-2025",
      height: 340,
    },
    {
      id: "5", 
      title: "Western Clothing Hub",
      description: "Clothing made easy using our simple e-commerce website with modern design and seamless shopping experience.",
      github: "https://github.com/K-Ore/clothing_store.git",
      live: "https://clothing-store-6zliic4to-k-ores-projects.vercel.app",
      height: 300,
    },
    {
      id: "6",
      title: "Studio at Glitters",
      description: "Studio specializing in brand identity, web design, and digital experiences that elevate your brand to new heights.",
      github: "https://github.com/K-Ore/studio_at_glitter.git",
      live: "https://studio-at-glitter-70uzigwc7-k-ores-projects.vercel.app",
      height: 380,
    },
    {
      id: "7",
      title: "Showk",
      description: "Experience the future of movie streaming with AI-powered recommendations that understand your unique taste and mood preferences.",
      github: "https://github.com/K-Ore/stream.git",
      live: "https://stream-o3pj0g0m1-k-ores-projects.vercel.app",
      date: "09-08-2025",
      height: 320,
    }
  ];

  const renderProjectCard = (project) => (
    <div className={styles.projectCard}>
      <div className={styles.cardContent}>
        <div className={styles.cardHeader}>
          <h3 className={styles.projectTitle}>
            {project.title}
          </h3>
          {project.date && (
            <div className={styles.projectDate}>
              <Calendar size={16} />
              <span>{project.date}</span>
            </div>
          )}
        </div>
        
        <p className={styles.projectDescription}>
          {project.description}
        </p>
        
        <div className={styles.cardActions}>
          {project.live && (
            <a href={project.live} className={styles.actionButton} target="_blank" rel="noopener noreferrer">
              <Eye size={18} />
              <span>Live</span>
            </a>
          )}
          
          {project.github && (
            <a href={project.github} className={styles.actionButton} target="_blank" rel="noopener noreferrer">
              <Github size={16} />
              <span>Code</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );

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
      <header className={styles.pageHeader}>
        <div className={styles.headerWrapper}>
          <h1 className={styles.pageTitle}>Live Projects</h1>
          <p className={styles.pageSubtitle}>
            Explore these fully deployed applications and their source code
          </p>
        </div>
      </header>

      <main className={styles.pageContent}>
        <Masonry
          items={projects}
          ease="power3.out"
          duration={0.6}
          stagger={0.08}
          animateFrom="bottom"
          scaleOnHover={true}
          hoverScale={1.03} // Reduced scale
          blurToFocus={true}
          renderItem={renderProjectCard}
        />
      </main>
    </div>
  );
};

export default LiveProjectsPage;
