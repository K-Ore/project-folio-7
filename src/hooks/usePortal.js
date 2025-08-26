import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';

/**
 * Custom hook for managing React portals
 * Provides document-in-document (PIP-like) functionality
 * @param {Object} options - Portal configuration
 * @returns {Object} Portal utilities and components
 */
export const usePortal = ({
  containerId = 'portal-root',
  className = 'portal-container',
  closeOnEscape = true,
  closeOnOverlay = true,
  preventScroll = true,
  focusManagement = true,
  animationDuration = 300,
  zIndex = 9999
} = {}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [portalContainer, setPortalContainer] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const previousActiveElement = useRef(null);
  const portalRef = useRef(null);
  const animationTimeoutRef = useRef(null);

  // Create or get existing portal container
  useEffect(() => {
    let container = document.getElementById(containerId);
    
    if (!container) {
      container = document.createElement('div');
      container.id = containerId;
      container.className = className;
      
      // Apply base styles
      Object.assign(container.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        zIndex: zIndex.toString(),
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      });
      
      document.body.appendChild(container);
    }
    
    setPortalContainer(container);
    
    // Cleanup on unmount
    return () => {
      const existingContainer = document.getElementById(containerId);
      if (existingContainer && existingContainer.children.length === 0) {
        document.body.removeChild(existingContainer);
      }
    };
  }, [containerId, className, zIndex]);

  // Handle body scroll prevention
  useEffect(() => {
    if (!preventScroll || !isOpen) return;
    
    const originalBodyStyle = document.body.style.overflow;
    const originalBodyPaddingRight = document.body.style.paddingRight;
    
    // Calculate scrollbar width
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    
    return () => {
      document.body.style.overflow = originalBodyStyle;
      document.body.style.paddingRight = originalBodyPaddingRight;
    };
  }, [isOpen, preventScroll]);

  // Handle focus management
  useEffect(() => {
    if (!focusManagement) return;
    
    if (isOpen) {
      // Store currently focused element
      previousActiveElement.current = document.activeElement;
      
      // Focus the portal container after animation
      setTimeout(() => {
        if (portalRef.current) {
          const firstFocusable = portalRef.current.querySelector(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (firstFocusable) {
            firstFocusable.focus();
          } else {
            portalRef.current.focus();
          }
        }
      }, animationDuration);
    } else if (previousActiveElement.current) {
      // Restore focus to previously focused element
      previousActiveElement.current.focus();
      previousActiveElement.current = null;
    }
  }, [isOpen, focusManagement, animationDuration]);

  // Handle keyboard events
  const handleKeyDown = useCallback((event) => {
    if (!isOpen) return;
    
    if (event.key === 'Escape' && closeOnEscape) {
      event.preventDefault();
      setIsOpen(false);
      return;
    }
    
    // Trap focus within portal
    if (event.key === 'Tab' && focusManagement && portalRef.current) {
      const focusableElements = portalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      if (focusableElements.length === 0) return;
      
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  }, [isOpen, closeOnEscape, focusManagement]);

  // Attach keyboard event listeners
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  // Open portal with animation
  const openPortal = useCallback(() => {
    if (isOpen || isAnimating) return;
    
    setIsAnimating(true);
    setIsOpen(true);
    
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
    
    animationTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
    }, animationDuration);
    
    // Development logging
    if (import.meta.env.MODE === 'development') {
      console.log('🚪 Portal opened');
    }
  }, [isOpen, isAnimating, animationDuration]);

  // Close portal with animation
  const closePortal = useCallback(() => {
    if (!isOpen || isAnimating) return;
    
    setIsAnimating(true);
    
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
    
    animationTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
      setIsAnimating(false);
    }, animationDuration);
    
    if (import.meta.env.MODE === 'development') {
      console.log('🚪 Portal closed');
    }
  }, [isOpen, isAnimating, animationDuration]);

  const togglePortal = useCallback(() => {
    if (isOpen) {
      closePortal();
    } else {
      openPortal();
    }
  }, [isOpen, openPortal, closePortal]);

  // Handle overlay click
  const handleOverlayClick = useCallback((event) => {
    if (closeOnOverlay && event.target === event.currentTarget) {
      closePortal();
    }
  }, [closeOnOverlay, closePortal]);

  // Portal overlay styles
  const overlayStyles = useMemo(() => ({
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: isAnimating && !isOpen ? 0 : 1,
    pointerEvents: isOpen ? 'auto' : 'none',
    transition: `opacity ${animationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
    zIndex
  }), [isOpen, isAnimating, animationDuration, zIndex]);

  // Portal content styles
  const contentStyles = useMemo(() => ({
    position: 'relative',
    maxWidth: '90vw',
    maxHeight: '90vh',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 20px 64px rgba(0, 0, 0, 0.3)',
    transform: isAnimating && !isOpen 
      ? 'scale(0.95) translateY(20px)' 
      : 'scale(1) translateY(0)',
    opacity: isAnimating && !isOpen ? 0 : 1,
    transition: `all ${animationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
    overflow: 'hidden'
  }), [isOpen, isAnimating, animationDuration]);

  // Portal component
  const Portal = useCallback(({ children, onClose }) => {
    if (!portalContainer || (!isOpen && !isAnimating)) return null;
    
    return createPortal(
      <div 
        style={overlayStyles}
        onClick={handleOverlayClick}
        aria-modal="true"
        role="dialog"
        aria-hidden={!isOpen}
      >
        <div 
          ref={portalRef}
          style={contentStyles}
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
          {onClose && (
            <button
              onClick={onClose || closePortal}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'rgba(0, 0, 0, 0.1)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '18px',
                color: '#666',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.background = 'rgba(0, 0, 0, 0.2)';
                e.target.style.color = '#000';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'rgba(0, 0, 0, 0.1)';
                e.target.style.color = '#666';
              }}
              aria-label="Close portal"
            >
              ×
            </button>
          )}
        </div>
      </div>,
      portalContainer
    );
  }, [portalContainer, isOpen, isAnimating, overlayStyles, contentStyles, handleOverlayClick, closePortal]);

  // Document portal specifically for document viewing
  const DocumentPortal = useCallback(({ src, title = "Document", onClose }) => {
    if (!portalContainer || (!isOpen && !isAnimating)) return null;
    
    return createPortal(
      <div 
        style={overlayStyles}
        onClick={handleOverlayClick}
        aria-modal="true"
        role="dialog"
        aria-label={`Viewing ${title}`}
      >
        <div 
          ref={portalRef}
          style={{
            ...contentStyles,
            width: '90vw',
            height: '90vh',
            display: 'flex',
            flexDirection: 'column'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{
            padding: '16px',
            borderBottom: '1px solid #eee',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#f8f9fa'
          }}>
            <h3 style={{ margin: 0, fontSize: '16px', color: '#333' }}>{title}</h3>
            <button
              onClick={onClose || closePortal}
              style={{
                background: 'rgba(0, 0, 0, 0.1)',
                border: 'none',
                borderRadius: '4px',
                padding: '8px 12px',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#666'
              }}
              aria-label="Close document"
            >
              Close
            </button>
          </div>
          <iframe
            src={src}
            style={{
              flex: 1,
              border: 'none',
              width: '100%',
              height: '100%'
            }}
            title={title}
            loading="lazy"
          />
        </div>
      </div>,
      portalContainer
    );
  }, [portalContainer, isOpen, isAnimating, overlayStyles, contentStyles, handleOverlayClick, closePortal]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, []);

  // Development logging
  useEffect(() => {
    if (import.meta.env.MODE === 'development' && window.__SAVI_DEV__) {
      window.__SAVI_DEV__.logRender('usePortal');
    }
  });

  return {
    isOpen,
    isAnimating,
    openPortal,
    closePortal,
    togglePortal,
    Portal,
    DocumentPortal,
    portalContainer
  };
};

export default usePortal;
