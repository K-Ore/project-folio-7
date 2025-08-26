import React, { Suspense, useRef, useEffect } from 'react';
import { User, MapPin } from 'lucide-react';
import { useViewport } from '../../contexts/ViewportContext';
import LazyImage from '../../components/UI/LazyImage/LazyImage'
import profile from '../../assets/profile.jpg';
import styles from './Hero.module.css';

const Hero = () => {
  const { dimensions } = useViewport();
  const heroCardRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroCardRef.current) return;
      const rect = heroCardRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      heroCardRef.current.style.setProperty('--x', `${x}%`);
      heroCardRef.current.style.setProperty('--y', `${y}%`);
    };

    const card = heroCardRef.current;
    if (card) {
      card.addEventListener('mousemove', handleMouseMove);
      return () => card.removeEventListener('mousemove', handleMouseMove);
    }
  }, []);

  const ProfilePlaceholder = () => (
    <div className={styles.profilePlaceholder}>
      <User size={48} color="rgba(255, 255, 255, 0.5)" />
    </div>
  );

  return (
    <section 
      className={styles.heroSection}
      style={{
        '--container-width': `${dimensions.width}px`,
        '--container-height': `${dimensions.height}px`,
        '--container-vw': `${dimensions.vw}px`,
        '--container-vh': `${dimensions.vh}px`,
      }}
    >
      <div className={styles.heroContent}>
        <div className={`${styles.heroCard} ${styles.liquidGlass}`} ref={heroCardRef}>
          <div className={styles.liquidSurface}>
            <div className={styles.profileSection}>
              <div className={styles.profileHoverLayout}>
                <div className={styles.profileAbout}>
                  <h3 className={styles.aboutTitle}>About Me</h3>
                  <p className={styles.aboutText}>
                    Namaste! I'm Vipul Sahdev, a passionate and results-driven Java Full Stack Developer based in Delhi, India. I've successfully transitioned my skills to the IT field, where I've spent the last six months building and deploying full-stack applications. My journey is unique, as I strive to bridge logical programming with a deeper, more spiritual understanding, creating solutions that are not only technically excellent but also built with purpose.
                  </p>
                </div>
              </div>              
              
              <div className={styles.profileCenter}>
                <Suspense fallback={<ProfilePlaceholder />}>
                  <LazyImage
                    src={profile}
                    alt="Vipul Sahdev Profile"
                    className={styles.profileImageContainer}
                    placeholder={<ProfilePlaceholder />}
                  />
                </Suspense>

                <h1 className={styles.heroTitle}>Vipul Sahdev</h1>

                <div className={styles.location}>
                  <MapPin size={16} />
                  <span>Delhi, India</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;