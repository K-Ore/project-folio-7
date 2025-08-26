/**
 * Application constants and configuration values
 */

// Glass morphism effect constants
export const GLASS_EFFECTS = {
  light: {
    blur: 8,
    opacity: 0.1,
    saturation: 1.4,
    brightness: 110
  },
  medium: {
    blur: 12,
    opacity: 0.15,
    saturation: 1.6,
    brightness: 105
  },
  heavy: {
    blur: 20,
    opacity: 0.2,
    saturation: 1.8,
    brightness: 100
  }
};

// Animation timing constants
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 600,
  verySlow: 1000
};

export const EASING = {
  default: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  sharp: 'cubic-bezier(0.4, 0, 1, 1)'
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
  mobile: 480,
  tablet: 768,
  laptop: 1024,
  desktop: 1200,
  widescreen: 1400
};

// Z-index scale for layering
export const Z_INDEX = {
  behind: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1010,
  fixed: 1020,
  overlay: 1030,
  modal: 1040,
  popover: 1050,
  tooltip: 1060,
  toast: 1070
};

// Theme colors and values
export const COLORS = {
  glass: {
    primary: 'rgba(255, 255, 255, 0.1)',
    secondary: 'rgba(255, 255, 255, 0.05)',
    accent: 'rgba(255, 255, 255, 0.2)',
    border: 'rgba(255, 255, 255, 0.15)'
  },
  text: {
    primary: 'rgba(255, 255, 255, 0.95)',
    secondary: 'rgba(255, 255, 255, 0.8)',
    muted: 'rgba(255, 255, 255, 0.6)',
    disabled: 'rgba(255, 255, 255, 0.4)'
  },
  status: {
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6'
  }
};

// API endpoints and configuration
export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'https://api.example.com',
  timeout: 10000,
  retryAttempts: 3,
  retryDelay: 1000
};

// Local storage keys
export const STORAGE_KEYS = {
  theme: 'savi_theme',
  userPreferences: 'savi_user_prefs',
  animationSettings: 'savi_animations',
  visitCount: 'savi_visit_count'
};

// Navigation sections
export const SECTIONS = {
  hero: 'hero',
  skills: 'skills', 
  vision: 'vision',
  projects: 'projects',
  resume: 'resume',
  contact: 'contact'
};

// Social media links
export const SOCIAL_LINKS = {
  github: 'https://github.com/K-Ore',
  linkedin: 'https://linkedin.com/in/vipul-sahdev-750312353',
  email: 'mailto:ipstat.care@gmail.com',
  portfolio: 'https://your-portfolio-url.com'
};

// Performance thresholds
export const PERFORMANCE = {
  imageLoadTimeout: 8000,
  lazyLoadThreshold: 0.1,
  lazyLoadRootMargin: '50px',
  debounceDelay: 300,
  throttleDelay: 100,
  maxRenderTime: 16 // 60fps
};

// Feature flags for conditional rendering
export const FEATURE_FLAGS = {
  enableAnimations: true,
  enableGlassEffects: true,
  enableLazyLoading: true,
  enableServiceWorker: false,
  enableAnalytics: false,
  enableDebugMode: import.meta.env.MODE === 'development'
};

// Accessibility settings
export const ACCESSIBILITY = {
  reducedMotionQuery: '(prefers-reduced-motion: reduce)',
  highContrastQuery: '(prefers-contrast: high)',
  darkModeQuery: '(prefers-color-scheme: dark)',
  focusOutlineWidth: '2px',
  minTouchTarget: 44 // pixels
};

// Device detection thresholds
export const DEVICE = {
  mobileMaxWidth: 768,
  tabletMaxWidth: 1024,
  touchDevice: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  highDPI: window.devicePixelRatio > 1.5,
  retina: window.devicePixelRatio >= 2
};

// Error messages
export const ERROR_MESSAGES = {
  imageLoadFailed: 'Failed to load image',
  networkError: 'Network connection error',
  timeout: 'Request timed out',
  notFound: 'Resource not found',
  serverError: 'Server error occurred',
  validationError: 'Validation error'
};

// Success messages
export const SUCCESS_MESSAGES = {
  imageLazyLoaded: 'Image loaded successfully',
  formSubmitted: 'Form submitted successfully',
  dataFetched: 'Data retrieved successfully',
  animationCompleted: 'Animation completed'
};

// Regular expressions for validation
export const REGEX = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  phone: /^\+?[\d\s\-\(\)]+$/,
  alphanumeric: /^[a-zA-Z0-9]+$/,
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
};

// Development mode constants
if (import.meta.env.MODE === 'development') {
  window.__SAVI_CONSTANTS__ = {
    GLASS_EFFECTS,
    ANIMATION_DURATION,
    EASING,
    BREAKPOINTS,
    Z_INDEX,
    COLORS,
    SECTIONS,
    PERFORMANCE,
    FEATURE_FLAGS
  };
}

// Freeze objects to prevent mutation
Object.freeze(GLASS_EFFECTS);
Object.freeze(ANIMATION_DURATION);
Object.freeze(EASING);
Object.freeze(BREAKPOINTS);
Object.freeze(Z_INDEX);
Object.freeze(COLORS);
Object.freeze(SECTIONS);
Object.freeze(SOCIAL_LINKS);
Object.freeze(PERFORMANCE);
Object.freeze(FEATURE_FLAGS);
Object.freeze(ACCESSIBILITY);
Object.freeze(DEVICE);
Object.freeze(ERROR_MESSAGES);
Object.freeze(SUCCESS_MESSAGES);
Object.freeze(REGEX);
