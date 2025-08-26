import React, { useState, memo } from 'react';
import { Download, ZoomIn, ZoomOut, RotateCw, Maximize2, Eye, FileText } from 'lucide-react';
import { useViewport } from '../../contexts/ViewportContext';
import { GlassCard } from '../../components/UI';
import styles from './Resume.module.css';
import GlassButton from '../../components/GlassButton/GlassButton';

const Resume = memo(() => {
  const { dimensions } = useViewport();
  const [showPDF, setShowPDF] = useState(false);
  const [hasViewed, setHasViewed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  
  const resumeUrl = '/VipulSahdevResume.pdf'; 

  const handleViewResume = () => {
    setShowPDF(true);
    setHasViewed(true);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = resumeUrl;
    link.download = 'VipulSahdevResume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 50));
  };

  const handleFullscreen = () => {
    const iframe = document.getElementById('resume-iframe');
    if (iframe && iframe.requestFullscreen) {
      iframe.requestFullscreen();
    }
  };

  const WelcomeScreen = () => (
    <div className={styles.welcomeScreen}>
      <GlassCard className={styles.welcomeCard}>
        <div className={styles.welcomeContent}>
          <div className={styles.welcomeIcon}>
            <FileText size={64} />
          </div>
          <h1 className={styles.welcomeTitle}>Professional Resume</h1>
          <p className={styles.welcomeDescription}>
            View my complete professional resume with experience, skills, qualifications, and achievements. 
            Ready for immediate access.
          </p>
          
          <div className={styles.welcomeActions}>
            <GlassButton 
              onClick={handleViewResume}
              className={`${styles.actionBtn} ${styles.viewBtn}`}
            >
              <Eye size={20} />
              <span>View Resume</span>
            </GlassButton>
            <GlassButton 
              onClick={handleDownload}
              className={`${styles.actionBtn} ${styles.downloadBtn}`}
            >
              <Download size={20} />
              <span>Download PDF</span>
            </GlassButton>
          </div>
          
          {hasViewed && (
            <div className={styles.viewedIndicator}>
              ✨ Previously viewed
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );

  // PDF Viewer Component
  const PDFViewer = () => (
    <div className={styles.resumeContainer}>
      {/* Header with Controls */}
      <div className={styles.resumeHeader}>
        <div className={styles.resumeHeaderContent}>
          <h1 className={styles.resumeTitle}>Vipul Sahdev - Resume</h1>
          
          <div className={styles.resumeControls}>
            <button 
              onClick={() => setShowPDF(false)}
              className={`${styles.controlBtn} ${styles.backBtn}`}
              title="Back to Welcome"
            >
              ← Back
            </button>
            
            <button 
              onClick={handleZoomOut}
              className={styles.controlBtn}
              disabled={zoomLevel <= 50}
              title="Zoom Out"
            >
              <ZoomOut size={18} />
            </button>
            
            <span className={styles.zoomLevel}>{zoomLevel}%</span>
            
            <button 
              onClick={handleZoomIn}
              className={styles.controlBtn}
              disabled={zoomLevel >= 200}
              title="Zoom In"
            >
              <ZoomIn size={18} />
            </button>
            
            <button 
              onClick={handleFullscreen}
              className={styles.controlBtn}
              title="Fullscreen"
            >
              <Maximize2 size={18} />
            </button>
            
            <button 
              onClick={handleDownload}
              className={`${styles.controlBtn} ${styles.downloadBtn}`}
              title="Download PDF"
            >
              <Download size={18} />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>

      {/* PDF Viewer Container */}
      <GlassCard className={styles.resumeViewer}>
        <div className={styles.pdfContainer}>
          <iframe
            id="resume-iframe"
            src={`${resumeUrl}#zoom=${zoomLevel}&scrollbar=1&toolbar=1&navpanes=1`}
            width="100%"
            height="100%"
            title="Vipul Sahdev Resume"
            className={styles.pdfIframe}
            onError={() => {
              console.error('PDF failed to load');
            }}
          />
        </div>
      </GlassCard>
    </div>
  );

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
      {showPDF ? <PDFViewer /> : <WelcomeScreen />}
    </div>
  );
});

Resume.displayName = 'Resume';

export default Resume;
