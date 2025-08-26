import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const ViewportContext = createContext();

export const useViewport = () => {
  const context = useContext(ViewportContext);
  if (!context) {
    throw new Error('useViewport must be used within a ViewportProvider');
  }
  return context;
};

export const ViewportProvider = ({ children }) => {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({
    width: 0,
    height: 0,
    vw: 0, // viewport width unit
    vh: 0, // viewport height unit
  });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({
          width,
          height,
          vw: width / 100, // 1vw = width/100
          vh: height / 100, // 1vh = height/100
        });
      }
    };

    // Initial measurement
    updateDimensions();

    // Set up ResizeObserver
    const resizeObserver = new ResizeObserver(updateDimensions);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Window resize fallback
    window.addEventListener('resize', updateDimensions);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, []);

  return (
    <ViewportContext.Provider value={{ dimensions, containerRef }}>
      {children}
    </ViewportContext.Provider>
  );
};
