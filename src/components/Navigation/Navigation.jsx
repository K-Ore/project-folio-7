import React, { useMemo, memo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Github, Linkedin, Mail, Heart, ArrowLeft } from 'lucide-react';
import styles from './Navigation.module.css';

const Navigation = memo(() => {
  const location = useLocation();
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  const socialLinks = useMemo(() => [
    {
      icon: <Github size={16} />,
      href: 'https://github.com/K-Ore',
      label: 'GitHub'
    },
    {
      icon: <Linkedin size={16} />,
      href: 'https://linkedin.com/in/vipul-sahdev-750312353',
      label: 'LinkedIn'
    },
    {
      icon: <Mail size={16} />,
      href: 'mailto:ipstat.care@gmail.com',
      label: 'Email'
    }
  ], []);

  const isOnProjectsPage = useMemo(() => {
    return location.pathname.startsWith('/projects');
  }, [location.pathname]);

  const navLinks = useMemo(() => {
    if (isOnProjectsPage) {
      return [
        { to: "/projects/interactive-demos", text: "Interactive Demos" },
        { to: "/projects/live-projects", text: "Live Projects" },
        { to: "/", text: "Back", icon: <ArrowLeft size={16} /> }
      ];
    }
    
    return [
      { to: "/projects/interactive-demos", text: "Projects" },
      { to: "/resume", text: "Resume" },
      { to: "/About", text: "About-Dev" }
    ];
  }, [isOnProjectsPage]);

  const isActiveLink = useCallback((linkPath) => {
    if (linkPath === "/" && isOnProjectsPage) {
      return false; 
    }
    return location.pathname === linkPath;
  }, [location.pathname, isOnProjectsPage]);

  return (
    <div className={styles.navigationContainer}>
      <div className={styles.navLogoContainer}>
        <Link to="/" className={styles.navLogo}>
          <div className={styles.logoContainer}>
            <div className={`${styles.logoText} ${styles.shimmer}`}>
              GenAlpha x Ai
            </div>
          </div>
        </Link>
      </div>
      
      <div className={styles.navLinksContainerWrapper}>
        <div className={styles.navLinksContainer}>
          <nav className={styles.navLinks} role="navigation" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link 
                key={link.to}
                to={link.to} 
                className={`${styles.navLink} ${styles.navLinkWithLine} ${
                  isActiveLink(link.to) ? styles.active : ''
                } ${link.icon ? styles.navLinkWithIcon : ''}`}
              >
                {link.icon && <span className={styles.linkIcon}>{link.icon}</span>}
                <span className={styles.shimmer}>{link.text}</span>
                <div className={styles.navHoverLine}></div>
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className={styles.navFooterContainerWrapper}>
        <div className={styles.navFooterContainer}>
          <div className={styles.navFooterSection}>
            <h3 className={`${styles.navFooterTitle} ${styles.shimmer}`}>
              Connect
            </h3>
            <div className={styles.navSocialLinks}>
              {socialLinks.map((social, index) => (
                <a
                  key={`${social.label}-${index}`}
                  href={social.href}
                  className={styles.navSocialLink}
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div className={styles.navFooterBottom}>
            <div className={styles.navFooterCopyright}>
              <span className={styles.shimmer}>© {currentYear}</span>
              <span className={styles.shimmer}>GenAlpha x Ai</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

Navigation.displayName = 'Navigation';

export default Navigation;
