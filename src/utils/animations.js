/**
 * Animation utility functions for smooth transitions and effects
 */

// Easing functions for smooth animations
export const easingFunctions = {
  easeInQuad: t => t * t,
  easeOutQuad: t => t * (2 - t),
  easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeInCubic: t => t * t * t,
  easeOutCubic: t => (--t) * t * t + 1,
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeInSine: t => 1 - Math.cos(t * Math.PI / 2),
  easeOutSine: t => Math.sin(t * Math.PI / 2),
  easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2
};

// Smooth scroll to element with custom easing
export const smoothScrollTo = (element, duration = 800, easing = 'easeInOutQuad', offset = 0) => {
  if (!element) return Promise.reject(new Error('Element not found'));

  const start = window.pageYOffset;
  const elementTop = element.getBoundingClientRect().top;
  const targetPosition = start + elementTop - offset;
  const distance = targetPosition - start;
  let startTime = null;

  const easingFunction = easingFunctions[easing] || easingFunctions.easeInOutQuad;

  return new Promise((resolve) => {
    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      const ease = easingFunction(progress);
      const currentPosition = start + (distance * ease);

      window.scrollTo(0, currentPosition);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      } else {
        resolve();
      }
    };

    requestAnimationFrame(animation);
  });
};

// Animate CSS property with custom easing
export const animateProperty = (
  element, 
  property, 
  fromValue, 
  toValue, 
  duration = 300, 
  easing = 'easeOutQuad',
  unit = ''
) => {
  if (!element) return Promise.reject(new Error('Element not found'));

  const easingFunction = easingFunctions[easing] || easingFunctions.easeOutQuad;
  const startValue = parseFloat(fromValue);
  const endValue = parseFloat(toValue);
  const changeValue = endValue - startValue;
  let startTime = null;

  return new Promise((resolve) => {
    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      const ease = easingFunction(progress);
      const currentValue = startValue + (changeValue * ease);

      element.style[property] = currentValue + unit;

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      } else {
        element.style[property] = endValue + unit;
        resolve();
      }
    };

    requestAnimationFrame(animation);
  });
};

// Stagger animation for multiple elements
export const staggerAnimation = (elements, animationFn, delay = 100) => {
  if (!Array.isArray(elements)) return Promise.resolve();

  const promises = elements.map((element, index) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        animationFn(element).then(resolve).catch(resolve);
      }, index * delay);
    });
  });

  return Promise.all(promises);
};

// Spring animation physics
export const springAnimation = (
  element,
  targetValue,
  options = {}
) => {
  const {
    property = 'transform',
    unit = 'px',
    stiffness = 300,
    damping = 20,
    mass = 1,
    precision = 0.01,
    onUpdate = null
  } = options;

  if (!element) return Promise.reject(new Error('Element not found'));

  let currentValue = parseFloat(element.style[property]) || 0;
  let velocity = 0;
  let startTime = null;

  return new Promise((resolve) => {
    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;

      // Spring physics calculations
      const force = -stiffness * (currentValue - targetValue);
      const dampingForce = -damping * velocity;
      const acceleration = (force + dampingForce) / mass;

      velocity += acceleration * 0.016; // ~60fps
      currentValue += velocity * 0.016;

      // Apply the value
      const value = property === 'transform' 
        ? `translateX(${currentValue}${unit})` 
        : currentValue + unit;
      
      element.style[property] = value;

      // Call update callback
      if (onUpdate) onUpdate(currentValue);

      // Check if animation should continue
      const isMoving = Math.abs(velocity) > precision;
      const isClose = Math.abs(targetValue - currentValue) > precision;

      if (isMoving || isClose) {
        requestAnimationFrame(animation);
      } else {
        // Snap to final value
        const finalValue = property === 'transform' 
          ? `translateX(${targetValue}${unit})` 
          : targetValue + unit;
        element.style[property] = finalValue;
        resolve();
      }
    };

    requestAnimationFrame(animation);
  });
};

// Intersection observer with animation trigger
export const observeAndAnimate = (elements, animationFn, options = {}) => {
  const {
    threshold = 0.1,
    rootMargin = '0px',
    once = true
  } = options;

  if (!('IntersectionObserver' in window)) {
    // Fallback for browsers without IntersectionObserver
    if (Array.isArray(elements)) {
      elements.forEach(element => animationFn(element));
    } else {
      animationFn(elements);
    }
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animationFn(entry.target);
        if (once) {
          observer.unobserve(entry.target);
        }
      }
    });
  }, { threshold, rootMargin });

  if (Array.isArray(elements)) {
    elements.forEach(element => observer.observe(element));
  } else {
    observer.observe(elements);
  }

  return observer;
};

// Performance-optimized requestAnimationFrame wrapper
export const animationFrame = {
  request: (callback) => {
    if (typeof callback !== 'function') return;
    return requestAnimationFrame(callback);
  },
  
  cancel: (id) => {
    if (id) cancelAnimationFrame(id);
  },

  // Throttled animation frame for performance
  throttled: (callback, fps = 60) => {
    let lastTime = 0;
    const interval = 1000 / fps;

    return (currentTime) => {
      if (currentTime - lastTime >= interval) {
        callback(currentTime);
        lastTime = currentTime;
      }
    };
  }
};

// Development mode animation debugging
if (import.meta.env.MODE === 'development') {
  window.__SAVI_ANIMATIONS__ = {
    easingFunctions,
    smoothScrollTo,
    animateProperty,
    staggerAnimation,
    springAnimation,
    observeAndAnimate,
    animationFrame
  };
}
