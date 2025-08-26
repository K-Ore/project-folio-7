import { useState, useEffect, useRef } from 'react';

export function useInView(targetRef, options = {}) {
  const [inView, setInView] = useState(false);
  const { threshold = 0.1, rootMargin = '0px', once = false } = options;

  useEffect(() => {
    if (!targetRef?.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isInView = entry.isIntersecting;
        setInView(isInView);
        
        if (isInView && once) {
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(targetRef.current);
    return () => observer.disconnect();
  }, [targetRef, threshold, rootMargin, once]);

  return inView;
}

export default useInView;
