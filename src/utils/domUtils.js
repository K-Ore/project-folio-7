/**
 * DOM manipulation and utility functions
 */

// Class manipulation utilities
export const addClass = (element, className) => {
  if (!element || !className) return;
  element.classList.add(className);
};

export const removeClass = (element, className) => {
  if (!element || !className) return;
  element.classList.remove(className);
};

export const toggleClass = (element, className) => {
  if (!element || !className) return;
  element.classList.toggle(className);
  return element.classList.contains(className);
};

export const hasClass = (element, className) => {
  if (!element || !className) return false;
  return element.classList.contains(className);
};

// Element visibility and positioning
export const isElementInViewport = (element, threshold = 0) => {
  if (!element) return false;
  
  const rect = element.getBoundingClientRect();
  const windowHeight = window.innerHeight || document.documentElement.clientHeight;
  const windowWidth = window.innerWidth || document.documentElement.clientWidth;
  
  const verticalThreshold = windowHeight * threshold;
  const horizontalThreshold = windowWidth * threshold;
  
  return (
    rect.top >= -verticalThreshold &&
    rect.left >= -horizontalThreshold &&
    rect.bottom <= windowHeight + verticalThreshold &&
    rect.right <= windowWidth + horizontalThreshold
  );
};

export const getElementOffset = (element) => {
  if (!element) return { top: 0, left: 0 };
  
  const rect = element.getBoundingClientRect();
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
  
  return {
    top: rect.top + scrollTop,
    left: rect.left + scrollLeft,
    width: rect.width,
    height: rect.height
  };
};

export const getViewportDimensions = () => ({
  width: window.innerWidth || document.documentElement.clientWidth,
  height: window.innerHeight || document.documentElement.clientHeight
});

// Scroll utilities
export const getScrollPosition = () => ({
  x: window.pageXOffset || document.documentElement.scrollLeft,
  y: window.pageYOffset || document.documentElement.scrollTop
});

export const scrollToTop = (smooth = true) => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: smooth ? 'smooth' : 'auto'
  });
};

export const scrollToElement = (element, offset = 0, smooth = true) => {
  if (!element) return;
  
  const elementTop = getElementOffset(element).top;
  const targetPosition = elementTop - offset;
  
  window.scrollTo({
    top: targetPosition,
    behavior: smooth ? 'smooth' : 'auto'
  });
};

// Event utilities
export const preventDefault = (event) => {
  if (event && event.preventDefault) {
    event.preventDefault();
  }
};

export const stopPropagation = (event) => {
  if (event && event.stopPropagation) {
    event.stopPropagation();
  }
};

export const stopAll = (event) => {
  preventDefault(event);
  stopPropagation(event);
};

// Element creation and manipulation
export const createElement = (tag, attributes = {}, content = '') => {
  const element = document.createElement(tag);
  
  Object.entries(attributes).forEach(([key, value]) => {
    if (key === 'className') {
      element.className = value;
    } else if (key === 'innerHTML') {
      element.innerHTML = value;
    } else if (key === 'textContent') {
      element.textContent = value;
    } else if (key.startsWith('data-')) {
      element.setAttribute(key, value);
    } else {
      element[key] = value;
    }
  });
  
  if (content) {
    element.textContent = content;
  }
  
  return element;
};

export const removeElement = (element) => {
  if (element && element.parentNode) {
    element.parentNode.removeChild(element);
  }
};

// CSS utilities
export const getComputedStyle = (element, property) => {
  if (!element) return null;
  
  const computed = window.getComputedStyle(element);
  return property ? computed.getPropertyValue(property) : computed;
};

export const setStyles = (element, styles) => {
  if (!element || typeof styles !== 'object') return;
  
  Object.entries(styles).forEach(([property, value]) => {
    element.style[property] = value;
  });
};

// Focus management
export const focusElement = (element, options = {}) => {
  if (!element) return;
  
  const { preventScroll = false, selectText = false } = options;
  
  element.focus({ preventScroll });
  
  if (selectText && element.select) {
    element.select();
  }
};

export const blurElement = (element) => {
  if (element && element.blur) {
    element.blur();
  }
};

export const getFocusableElements = (container = document) => {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]'
  ].join(', ');
  
  return Array.from(container.querySelectorAll(focusableSelectors));
};

// Device and browser detection
export const isTouchDevice = () => {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

export const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

export const supportsPassiveEvents = () => {
  let supportsPassive = false;
  try {
    const options = {
      get passive() {
        supportsPassive = true;
        return false;
      }
    };
    window.addEventListener('testPassive', null, options);
    window.removeEventListener('testPassive', null, options);
  } catch (err) {
    supportsPassive = false;
  }
  return supportsPassive;
};

// Debounced and throttled event handlers
export const debounceEvent = (func, delay = 300) => {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
};

export const throttleEvent = (func, delay = 100) => {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func.apply(this, args);
    }
  };
};

// Local storage utilities for DOM-related data
export const saveElementState = (element, key, data) => {
  if (!element || !key) return;
  
  try {
    const elementId = element.id || element.dataset.stateId || Math.random().toString(36);
    const stateKey = `element_state_${key}_${elementId}`;
    localStorage.setItem(stateKey, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to save element state:', error);
  }
};

export const loadElementState = (element, key) => {
  if (!element || !key) return null;
  
  try {
    const elementId = element.id || element.dataset.stateId;
    if (!elementId) return null;
    
    const stateKey = `element_state_${key}_${elementId}`;
    const data = localStorage.getItem(stateKey);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.warn('Failed to load element state:', error);
    return null;
  }
};

// Performance monitoring
export const measureElementPerformance = (element, operation) => {
  if (!element || typeof operation !== 'function') return;
  
  const startTime = performance.now();
  const result = operation(element);
  const endTime = performance.now();
  
  if (import.meta.env.MODE === 'development') {
    console.log(`Element operation took ${endTime - startTime} milliseconds`);
  }
  
  return result;
};

// Development mode utilities
if (import.meta.env.MODE === 'development') {
  window.__SAVI_DOM_UTILS__ = {
    addClass,
    removeClass,
    toggleClass,
    hasClass,
    isElementInViewport,
    getElementOffset,
    getViewportDimensions,
    getScrollPosition,
    scrollToElement,
    createElement,
    setStyles,
    focusElement,
    getFocusableElements,
    isTouchDevice,
    isMobileDevice,
    debounceEvent,
    throttleEvent
  };
}
